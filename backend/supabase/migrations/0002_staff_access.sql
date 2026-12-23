-- Existing administrator privileges require manual review before activation.
update public.admins set role = 'owner', is_active = false;
alter table public.admins
  alter column role drop default,
  alter column is_active set default false,
  add constraint admins_role_check check (role in ('owner', 'admissions', 'editor')),
  add constraint admins_active_link_check check (not is_active or auth_user_id is not null) not valid;
alter table public.admins validate constraint admins_active_link_check;

create schema if not exists school_private;
revoke all on schema school_private from public, anon, authenticated;

create table school_private.audit_events (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid,
  action text not null,
  record_id uuid not null,
  occurred_at timestamptz not null default now()
);
alter table school_private.audit_events enable row level security;

create function public.current_staff_role()
returns text language sql stable security definer set search_path = ''
as $$
  select role from public.admins where auth_user_id = (select auth.uid()) and is_active;
$$;
revoke execute on function public.current_staff_role() from public, anon;
grant execute on function public.current_staff_role() to authenticated;

create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = ''
as $$
  select public.current_staff_role() is not null;
$$;
revoke execute on function public.is_admin() from public, anon;
grant execute on function public.is_admin() to authenticated;

create function public.is_verified_owner()
returns boolean language sql stable security definer set search_path = ''
as $$
  select coalesce(public.current_staff_role() = 'owner' and (select auth.jwt()->>'aal') = 'aal2', false);
$$;
revoke execute on function public.is_verified_owner() from public, anon;
grant execute on function public.is_verified_owner() to authenticated;

create function school_private.protect_owner()
returns trigger language plpgsql security definer set search_path = ''
as $$
begin
  perform pg_advisory_xact_lock(647809916100211::bigint);
  if old.role = 'owner' and old.is_active then
    if tg_op = 'DELETE' or new.role <> 'owner' or not new.is_active
       or new.auth_user_id is distinct from old.auth_user_id then
      perform 1 from public.admins a where a.id <> old.id and a.role = 'owner' and a.is_active limit 1 for share;
      if not found then
        raise exception 'At least one linked active owner is required' using errcode = '23514';
      end if;
    end if;
  end if;
  if tg_op = 'DELETE' then return old; end if;
  new.updated_at := now();
  return new;
end;
$$;

create trigger admins_protect_owner before update or delete on public.admins
for each row execute function school_private.protect_owner();

create function school_private.audit_row()
returns trigger language plpgsql security definer set search_path = ''
as $$
begin
  insert into school_private.audit_events (actor_id, action, record_id)
    values (auth.uid(), tg_table_name || '.' || lower(tg_op), coalesce(new.id, old.id));
  return null;
end;
$$;

create trigger admins_audit after insert or update or delete on public.admins
for each row execute function school_private.audit_row();

drop policy "Admins full access to admins table" on public.admins;
revoke all on public.admins from public, anon, authenticated;
grant select on public.admins to authenticated;
grant insert (auth_user_id,email,full_name,role,is_active), update (auth_user_id,email,full_name,role,is_active)
  on public.admins to authenticated;
create policy "Staff read own active account or verified owner list" on public.admins for select to authenticated
  using ((is_active and auth_user_id = (select auth.uid())) or (select public.is_verified_owner()));
create policy "Verified owner adds staff" on public.admins for insert to authenticated
  with check ((select public.is_verified_owner()));
create policy "Verified owner edits staff" on public.admins for update to authenticated
  using ((select public.is_verified_owner())) with check ((select public.is_verified_owner()));

drop policy "Public can insert admission enquiries" on public.admission_enquiries;
drop policy "Admins full access to admission enquiries" on public.admission_enquiries;
revoke all on public.admission_enquiries from public, anon, authenticated;

drop policy "Admins full access to gallery" on public.gallery;
revoke all on public.gallery from public, anon, authenticated;
grant select on public.gallery to anon, authenticated;

-- Public content tables contain delivery fields. Editorial changes are stored separately.
do $$
declare
  item record;
begin
  for item in select * from (values
    ('school_settings','school settings'), ('programs','programs'),
    ('gallery_categories','gallery categories'), ('events','events'),
    ('announcements','announcements'), ('testimonials','testimonials'),
    ('faqs','FAQs'), ('documents','documents'), ('page_content','page content')
  ) as items(table_name, policy_name) loop
    execute format('drop policy %I on public.%I', 'Admins full access to ' || item.policy_name, item.table_name);
    execute format('revoke all on public.%I from public, anon, authenticated', item.table_name);
    execute format('grant select on public.%I to anon, authenticated', item.table_name);
    execute format('grant insert, update, delete on public.%I to authenticated', item.table_name);
    execute format('create policy "Verified owner manages content" on public.%I for all to authenticated using ((select public.is_verified_owner())) with check ((select public.is_verified_owner()))', item.table_name);
  end loop;
end;
$$;
