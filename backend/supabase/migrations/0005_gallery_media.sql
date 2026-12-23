alter table public.gallery
  alter column is_published set default false,
  add column featured_order integer check (featured_order >= 0),
  add column focal_x numeric not null default 0.5 check (focal_x between 0 and 1),
  add column focal_y numeric not null default 0.5 check (focal_y between 0 and 1),
  add column width integer check (width > 0),
  add column height integer check (height > 0),
  add column delivery_version bigint check (delivery_version > 0),
  add column image_url_400 text,
  add column image_url_800 text,
  add column image_url_1200 text;

-- Legacy rows are retained for review. They have no linked permission or media version.
update public.gallery set is_published = false where is_published;
update public.gallery g set category_id = c.id from public.gallery_categories c
  where g.category_slug = c.slug and g.category_id is distinct from c.id;
create index gallery_category_order_idx on public.gallery (category_slug, display_order, id) where is_published;

drop policy "Public can view published gallery items" on public.gallery;
create function school_private.sync_gallery_category_slug()
returns trigger language plpgsql security definer set search_path = ''
as $$
begin
  update public.gallery set category_slug = new.slug, updated_at = now() where category_id = new.id;
  return null;
end;
$$;

create trigger gallery_categories_sync_slug after update of slug on public.gallery_categories
for each row when (new.slug is distinct from old.slug)
execute function school_private.sync_gallery_category_slug();

create table school_private.media_versions (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null,
  state text not null default 'draft' check (state in ('draft','review','publishing','published','withdrawn','rejected')),
  category_slug text not null references public.gallery_categories(slug) on update cascade on delete restrict,
  title text not null,
  alt_text text not null,
  caption text,
  focal_x numeric not null check (focal_x between 0 and 1),
  focal_y numeric not null check (focal_y between 0 and 1),
  featured_order integer check (featured_order >= 0),
  source text not null,
  permission_reference text not null,
  original_public_id text generated always as ('school-drafts/' || id::text) stored,
  original_asset_id text unique,
  original_version bigint,
  original_format text,
  width integer,
  height integer,
  display_public_id text unique,
  gallery_id uuid unique references public.gallery(id) on delete restrict,
  publish_token uuid,
  publish_lease_until timestamptz,
  reviewed_by uuid,
  reviewed_at timestamptz,
  withdrawn_at timestamptz,
  created_at timestamptz not null default now()
);
alter table school_private.media_versions enable row level security;
create index media_versions_owner_idx on school_private.media_versions (owner_id, created_at desc, id);

create function school_private.has_gallery_approval(p_gallery_id uuid)
returns boolean language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from school_private.media_versions m
    where m.gallery_id = p_gallery_id and m.state = 'published'
      and m.reviewed_by is not null and m.reviewed_at is not null
  );
$$;
revoke execute on function school_private.has_gallery_approval(uuid) from public;
grant execute on function school_private.has_gallery_approval(uuid) to anon, authenticated;

create policy "Read approved gallery delivery" on public.gallery for select to anon, authenticated using (
  is_published and delivery_version is not null and school_private.has_gallery_approval(id) and
  exists (select 1 from public.gallery_categories c where c.id = category_id and c.slug = category_slug and c.is_active)
);


create table school_private.media_cleanup (
  id uuid primary key default gen_random_uuid(),
  media_id uuid not null references school_private.media_versions(id) on delete cascade,
  public_id text not null unique,
  delivery_type text not null check (delivery_type in ('upload','authenticated')),
  verify_urls text[] not null default '{}',
  state text not null default 'pending' check (state in ('pending','running','removed')),
  attempts integer not null default 0,
  next_attempt_at timestamptz not null default now(),
  lease_id uuid,
  lease_expires_at timestamptz,
  removed_at timestamptz
);
alter table school_private.media_cleanup enable row level security;
create index media_cleanup_due_idx on school_private.media_cleanup (next_attempt_at) where state in ('pending','running');

create function school_private.media_actor(p_actor uuid, p_owner_required boolean default false)
returns text language plpgsql volatile security definer set search_path = ''
as $$
declare
  v_role text;
begin
  select role into v_role from public.admins where auth_user_id = p_actor and is_active for share;
  if v_role is null or v_role not in ('owner','editor') or (p_owner_required and v_role <> 'owner') then
    raise insufficient_privilege;
  end if;
  return v_role;
end;
$$;

create function public.create_school_media(p_actor uuid, p_fields jsonb)
returns uuid language plpgsql volatile security definer set search_path = ''
as $$
declare
  v_id uuid;
begin
  perform school_private.media_actor(p_actor);
  perform 1 from public.gallery_categories where slug = p_fields->>'category_slug' and is_active for share;
  if not found then return null; end if;
  insert into school_private.media_versions (
    owner_id, category_slug, title, alt_text, caption, focal_x, focal_y, featured_order, source, permission_reference
  ) values (
    p_actor, p_fields->>'category_slug', p_fields->>'title', p_fields->>'alt_text', p_fields->>'caption',
    (p_fields->>'focal_x')::numeric, (p_fields->>'focal_y')::numeric, (p_fields->>'featured_order')::integer,
    p_fields->>'source', p_fields->>'permission_reference'
  ) returning id into v_id;
  insert into school_private.audit_events (actor_id, action, record_id) values (p_actor,'media.draft',v_id);
  return v_id;
end;
$$;

create function public.get_school_media(p_actor uuid, p_id uuid default null)
returns table (
  id uuid, state text, category_slug text, title text, alt_text text, caption text, created_at timestamptz,
  original_public_id text, original_asset_id text, original_version bigint, original_format text,
  gallery_id uuid, removal_status text, source text, permission_reference text,
  focal_x numeric, focal_y numeric, featured_order integer
)
language plpgsql volatile security definer set search_path = ''
as $$
declare
  v_role text := school_private.media_actor(p_actor);
begin
  return query select m.id,m.state,m.category_slug,m.title,m.alt_text,m.caption,m.created_at,m.original_public_id,
    m.original_asset_id,m.original_version,m.original_format,m.gallery_id,
    case when m.state in ('withdrawn','rejected') then
      case when exists (select 1 from school_private.media_cleanup c where c.media_id = m.id and c.state <> 'removed')
        then 'pending' else 'removed' end
    end, case when v_role = 'owner' then m.source end,
    case when v_role = 'owner' then m.permission_reference end, m.focal_x, m.focal_y, m.featured_order
  from school_private.media_versions m
  where (p_id is null or m.id = p_id) and (v_role = 'owner' or m.owner_id = p_actor)
  order by m.created_at desc, m.id limit 100;
end;
$$;

create function public.finalize_school_media(p_actor uuid, p_id uuid, p_asset jsonb)
returns text language plpgsql volatile security definer set search_path = ''
as $$
declare
  v_role text := school_private.media_actor(p_actor);
  v_state text;
begin
  select state into v_state from school_private.media_versions where id = p_id
    and (v_role = 'owner' or owner_id = p_actor) for update;
  if not found then return 'missing'; end if;
  if v_state <> 'draft' then return v_state; end if;
  if p_asset is null then
    update school_private.media_versions set state = 'rejected' where id = p_id;
    insert into school_private.media_cleanup (media_id,public_id,delivery_type,next_attempt_at)
      select id,original_public_id,'authenticated',greatest(now(),created_at + interval '75 minutes')
      from school_private.media_versions where id = p_id;
    insert into school_private.audit_events (actor_id,action,record_id) values (p_actor,'media.rejected',p_id);
    return 'rejected';
  end if;
  update school_private.media_versions set state = 'review', original_asset_id = p_asset->>'asset_id',
    original_version = (p_asset->>'version')::bigint, original_format = p_asset->>'format',
    width = (p_asset->>'width')::integer, height = (p_asset->>'height')::integer where id = p_id;
  insert into school_private.audit_events (actor_id,action,record_id) values (p_actor,'media.review',p_id);
  return 'review';
end;
$$;

create function public.begin_school_media_publish(p_actor uuid, p_id uuid)
returns jsonb language plpgsql volatile security definer set search_path = ''
as $$
declare
  v_media school_private.media_versions%rowtype;
begin
  perform school_private.media_actor(p_actor,true);
  select * into v_media from school_private.media_versions where id = p_id for update;
  if not found then return jsonb_build_object('result','missing'); end if;
  if v_media.state = 'published' then
    return jsonb_build_object('result','published','gallery_id',v_media.gallery_id);
  end if;
  if v_media.state <> 'review' and (v_media.state <> 'publishing' or v_media.publish_lease_until > now()) then
    return jsonb_build_object('result','conflict');
  end if;
  update school_private.media_versions set state = 'publishing',
    publish_token = gen_random_uuid(), publish_lease_until = now() + interval '3 minutes',
    display_public_id = coalesce(display_public_id, 'school-gallery/' || gen_random_uuid()::text)
    where id = p_id returning * into v_media;
  return jsonb_build_object('result','reserved','token',v_media.publish_token,
    'original_public_id',v_media.original_public_id,'original_asset_id',v_media.original_asset_id,
    'original_version',v_media.original_version,'original_format',v_media.original_format,
    'display_public_id',v_media.display_public_id);
end;
$$;

create function public.finish_school_media_publish(p_actor uuid, p_id uuid, p_token uuid, p_display jsonb)
returns uuid language plpgsql volatile security definer set search_path = ''
as $$
declare
  v_media school_private.media_versions%rowtype;
  v_category_id uuid;
  v_gallery_id uuid;
begin
  perform school_private.media_actor(p_actor,true);
  select * into v_media from school_private.media_versions where id = p_id for update;
  if not found or v_media.state <> 'publishing' or v_media.publish_token <> p_token
      or v_media.publish_lease_until <= now() then return null; end if;
  select id into v_category_id from public.gallery_categories where slug = v_media.category_slug and is_active for share;
  if not found then return null; end if;
  insert into public.gallery (
    category_id, category_slug, title, caption, alt_text, focal_x, focal_y, featured_order, width, height,
    delivery_version, image_url, thumbnail_url, image_url_400, image_url_800, image_url_1200, is_published
  ) values (
    v_category_id, v_media.category_slug, v_media.title, v_media.caption, v_media.alt_text,
    v_media.focal_x, v_media.focal_y, v_media.featured_order, (p_display->>'width')::integer,
    (p_display->>'height')::integer, (p_display->>'version')::bigint, p_display->>'image_url',
    coalesce(p_display->>'image_url_400', p_display->>'image_url'), p_display->>'image_url_400', p_display->>'image_url_800',
    p_display->>'image_url_1200', true
  ) returning id into v_gallery_id;
  update school_private.media_versions set state = 'published', gallery_id = v_gallery_id,
    reviewed_by = p_actor, reviewed_at = now(), publish_token = null, publish_lease_until = null
    where id = p_id;
  insert into school_private.audit_events (actor_id,action,record_id) values (p_actor,'media.published',p_id);
  return v_gallery_id;
end;
$$;

create function public.withdraw_school_media(p_actor uuid, p_id uuid)
returns text language plpgsql volatile security definer set search_path = ''
as $$
declare
  v_media school_private.media_versions%rowtype;
  v_urls text[];
begin
  perform school_private.media_actor(p_actor,true);
  select * into v_media from school_private.media_versions where id = p_id for update;
  if not found then return 'missing'; end if;
  if v_media.state <> 'withdrawn' then
    update public.gallery set is_published = false, updated_at = now() where id = v_media.gallery_id
      returning array_remove(array[image_url,image_url_400,image_url_800,image_url_1200],null) into v_urls;
    update school_private.media_versions set state = 'withdrawn', withdrawn_at = now(),
      publish_token = null, publish_lease_until = null where id = p_id;
    if v_media.display_public_id is not null then
      insert into school_private.media_cleanup (media_id,public_id,delivery_type,verify_urls,next_attempt_at)
        values (p_id,v_media.display_public_id,'upload',coalesce(v_urls,'{}'),
          greatest(now(),v_media.publish_lease_until + interval '5 minutes')) on conflict (public_id) do nothing;
    end if;
    insert into school_private.media_cleanup (media_id,public_id,delivery_type,next_attempt_at)
      values (p_id,v_media.original_public_id,'authenticated',greatest(now(),v_media.created_at + interval '75 minutes'))
      on conflict (public_id) do nothing;
    insert into school_private.audit_events (actor_id,action,record_id) values (p_actor,'media.withdrawn',p_id);
  end if;
  if exists (select 1 from school_private.media_cleanup where media_id = p_id and state <> 'removed') then
    return 'pending';
  end if;
  return 'removed';
end;
$$;

create function public.claim_school_media_cleanup(p_limit integer)
returns table (id uuid, public_id text, delivery_type text, verify_urls text[], attempts integer, lease_id uuid)
language plpgsql volatile security definer set search_path = ''
as $$
begin
  with expired as (
    update school_private.media_versions set state = 'rejected'
    where state = 'draft' and created_at < now() - interval '24 hours' returning *
  )
  insert into school_private.media_cleanup (media_id,public_id,delivery_type)
    select m.id,m.original_public_id,'authenticated' from expired m on conflict on constraint media_cleanup_public_id_key do nothing;

  with stalled as (
    select m.id, m.display_public_id from school_private.media_versions m where m.state = 'publishing'
      and m.publish_lease_until < now() - interval '1 hour' for update skip locked
  ), reset as (
    update school_private.media_versions m set state = 'review', display_public_id = null,
      publish_token = null, publish_lease_until = null
    from stalled where m.id = stalled.id returning m.id, stalled.display_public_id
  )
  insert into school_private.media_cleanup (media_id,public_id,delivery_type)
    select r.id,r.display_public_id,'upload' from reset r on conflict on constraint media_cleanup_public_id_key do nothing;

  return query
    with due as (
      select c.id from school_private.media_cleanup c where c.next_attempt_at <= now()
        and (c.state = 'pending' or (c.state = 'running' and c.lease_expires_at <= now()))
        order by c.next_attempt_at, c.id limit greatest(0,least(p_limit,25)) for update skip locked
    )
    update school_private.media_cleanup c set state = 'running', attempts = c.attempts + 1,
      lease_id = gen_random_uuid(), lease_expires_at = now() + interval '2 minutes'
    from due where c.id = due.id returning c.id,c.public_id,c.delivery_type,c.verify_urls,c.attempts,c.lease_id;
end;
$$;

create function public.finish_school_media_cleanup(p_id uuid, p_lease_id uuid, p_removed boolean, p_retry_seconds integer)
returns void language sql volatile security definer set search_path = ''
as $$
  update school_private.media_cleanup set state = case when p_removed then 'removed' else 'pending' end,
    removed_at = case when p_removed then now() end, lease_id = null, lease_expires_at = null,
    next_attempt_at = now() + make_interval(secs => greatest(0,least(p_retry_seconds,86400)))
  where id = p_id and lease_id = p_lease_id and state = 'running';
$$;

revoke execute on function public.create_school_media(uuid,jsonb), public.get_school_media(uuid,uuid),
  public.finalize_school_media(uuid,uuid,jsonb), public.begin_school_media_publish(uuid,uuid),
  public.finish_school_media_publish(uuid,uuid,uuid,jsonb), public.withdraw_school_media(uuid,uuid),
  public.claim_school_media_cleanup(integer), public.finish_school_media_cleanup(uuid,uuid,boolean,integer)
from public, anon, authenticated;
grant execute on function public.create_school_media(uuid,jsonb), public.get_school_media(uuid,uuid),
  public.finalize_school_media(uuid,uuid,jsonb), public.begin_school_media_publish(uuid,uuid),
  public.finish_school_media_publish(uuid,uuid,uuid,jsonb), public.withdraw_school_media(uuid,uuid),
  public.claim_school_media_cleanup(integer), public.finish_school_media_cleanup(uuid,uuid,boolean,integer)
to service_role;
