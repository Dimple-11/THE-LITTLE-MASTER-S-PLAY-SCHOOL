alter table public.admission_enquiries
  add column kind text not null default 'admission',
  add column request_id uuid not null default gen_random_uuid(),
  add column academic_session text,
  add column next_follow_up_at timestamptz,
  add column assigned_to uuid references public.admins(id) on delete set null,
  alter column child_age_group drop not null,
  alter column interested_class drop not null,
  add constraint admission_enquiries_request_id_key unique (request_id),
  add constraint admission_enquiries_fields_check check (
    (kind = 'admission' and child_age_group is not null and interested_class is not null)
    or (kind = 'contact' and message is not null and btrim(message) <> ''
      and child_age_group is null and interested_class is null and child_name is null)
  );

create index admission_enquiries_inbox_idx on public.admission_enquiries (assigned_to, status, created_at desc, id);
create index admission_enquiries_kind_created_idx on public.admission_enquiries (kind, created_at desc, id);
create index admission_enquiries_follow_up_idx on public.admission_enquiries (assigned_to, next_follow_up_at)
  where next_follow_up_at is not null;

grant select on public.admission_enquiries to authenticated;
grant update (status, internal_notes, assigned_to, next_follow_up_at) on public.admission_enquiries to authenticated;

create policy "Staff read allowed enquiries" on public.admission_enquiries for select to authenticated using (
  (select public.is_verified_owner())
  or ((select public.current_staff_role()) = 'admissions'
    and assigned_to in (select id from public.admins where auth_user_id = (select auth.uid()) and is_active))
);
create policy "Staff update allowed enquiries" on public.admission_enquiries for update to authenticated using (
  (select public.is_verified_owner())
  or ((select public.current_staff_role()) = 'admissions'
    and assigned_to in (select id from public.admins where auth_user_id = (select auth.uid()) and is_active))
) with check (
  (select public.is_verified_owner())
  or ((select public.current_staff_role()) = 'admissions'
    and assigned_to in (select id from public.admins where auth_user_id = (select auth.uid()) and is_active))
);

create function school_private.update_enquiry()
returns trigger language plpgsql security definer set search_path = ''
as $$
begin
  if new.assigned_to is distinct from old.assigned_to and auth.uid() is not null and not public.is_verified_owner() then
    raise insufficient_privilege;
  end if;
  if new.assigned_to is distinct from old.assigned_to and new.assigned_to is not null then
    perform 1 from public.admins where id = new.assigned_to and role = 'admissions' and is_active for share;
    if not found then
      raise exception 'Choose an active admissions staff member' using errcode = '23514';
    end if;
  end if;
  if new.status is distinct from old.status then
    insert into school_private.audit_events (actor_id,action,record_id)
      values (auth.uid(),'enquiry.status.' || new.status,new.id);
  end if;
  if new.assigned_to is distinct from old.assigned_to then
    insert into school_private.audit_events (actor_id,action,record_id)
      values (auth.uid(),'enquiry.assignment',new.id);
  end if;
  if new.internal_notes is distinct from old.internal_notes then
    insert into school_private.audit_events (actor_id,action,record_id)
      values (auth.uid(),'enquiry.notes',new.id);
  end if;
  if new.next_follow_up_at is distinct from old.next_follow_up_at then
    insert into school_private.audit_events (actor_id,action,record_id)
      values (auth.uid(),'enquiry.follow_up',new.id);
  end if;
  new.updated_at := now();
  return new;
end;
$$;

create trigger admission_enquiries_update before update on public.admission_enquiries
for each row execute function school_private.update_enquiry();

create function public.enquiry_status_counts()
returns table (status text, total bigint)
language sql stable security invoker set search_path = ''
as $$
  select e.status, count(*) from public.admission_enquiries e group by e.status;
$$;
revoke execute on function public.enquiry_status_counts() from public, anon;
grant execute on function public.enquiry_status_counts() to authenticated;
