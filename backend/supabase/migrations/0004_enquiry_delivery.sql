create table school_private.intake_rate_limits (
  bucket text not null,
  window_start timestamptz not null,
  attempts integer not null,
  primary key (bucket, window_start)
);
alter table school_private.intake_rate_limits enable row level security;

create function public.consume_school_rate_limit(p_bucket text, p_limit integer)
returns boolean language plpgsql volatile security definer set search_path = ''
as $$
declare
  v_count integer;
  v_start timestamptz := date_bin(interval '10 minutes', now(), '2000-01-01 UTC'::timestamptz);
begin
  insert into school_private.intake_rate_limits(bucket, window_start, attempts)
    values (p_bucket, v_start, 1)
  on conflict (bucket, window_start)
    do update set attempts = school_private.intake_rate_limits.attempts + 1
    where school_private.intake_rate_limits.attempts < p_limit
  returning attempts into v_count;
  return v_count is not null;
end;
$$;

create table school_private.notification_jobs (
  id uuid primary key default gen_random_uuid(),
  enquiry_id uuid not null references public.admission_enquiries(id) on delete cascade,
  purpose text not null check (purpose in ('school_alert','parent_receipt')),
  payload jsonb not null,
  state text not null default 'queued' check (state in ('queued','sending','accepted','failed','needs_review')),
  attempts integer not null default 0,
  first_attempt_at timestamptz,
  next_attempt_at timestamptz not null default now(),
  lease_id uuid,
  lease_expires_at timestamptz,
  provider_id text,
  outcome text,
  created_at timestamptz not null default now(),
  unique (enquiry_id, purpose)
);
alter table school_private.notification_jobs enable row level security;
create index notification_jobs_due_idx on school_private.notification_jobs (next_attempt_at) where state in ('queued','sending');

create function public.record_school_enquiry(
  p_request_id uuid, p_fields jsonb, p_from text, p_alert_to text, p_site_url text
) returns jsonb language plpgsql volatile security definer set search_path = ''
as $$
declare
  v_existing public.admission_enquiries%rowtype;
  v_settings public.school_settings%rowtype;
  v_id uuid;
  v_reference text;
  v_kind text := p_fields->>'kind';
  v_name text := p_fields->>'parent_name';
  v_phone text := p_fields->>'phone';
  v_email text := p_fields->>'email';
  v_child_name text := p_fields->>'child_name';
  v_child_age text := p_fields->>'child_age_group';
  v_class text := p_fields->>'interested_class';
  v_message text := p_fields->>'message';
begin
  perform pg_advisory_xact_lock(hashtextextended(p_request_id::text, 104339));
  select * into v_existing from public.admission_enquiries where request_id = p_request_id;
  if found then
    if row(v_existing.kind,v_existing.parent_name,v_existing.phone,v_existing.email,v_existing.child_name,
           v_existing.child_age_group,v_existing.interested_class,v_existing.message)
       is distinct from row(v_kind,v_name,v_phone,v_email,v_child_name,v_child_age,v_class,v_message) then
      return jsonb_build_object('result','conflict');
    end if;
    return jsonb_build_object('result','replayed','reference_id',v_existing.reference_id);
  end if;

  if v_kind = 'admission' then
    select * into v_settings from public.school_settings for share;
    if not found or not v_settings.is_admission_open or
        nullif(btrim(v_settings.academic_session), '') is null then
      return jsonb_build_object('result','closed');
    end if;
    perform 1 from public.programs where slug = lower(v_class) and is_active for share;
    if not found then return jsonb_build_object('result','inactive_class'); end if;
  end if;

  v_reference := 'LM-' || upper(replace(gen_random_uuid()::text, '-', ''));
  insert into public.admission_enquiries (
    reference_id, request_id, kind, parent_name, phone, email, child_name, child_age_group,
    interested_class, message, academic_session
  ) values (
    v_reference, p_request_id, v_kind, v_name, v_phone, v_email, v_child_name, v_child_age,
    v_class, v_message, v_settings.academic_session
  ) returning id into v_id;

  insert into school_private.notification_jobs (enquiry_id, purpose, payload)
  values (v_id, 'school_alert', jsonb_build_object(
    'from', p_from, 'to', jsonb_build_array(p_alert_to),
    'subject', 'New school enquiry ' || v_reference,
    'text', 'Reference ' || v_reference || E'\nReview the enquiry in the staff dashboard.\n' ||
      p_site_url || '/little-masters-control'
  ));
  if v_email is not null then
    insert into school_private.notification_jobs (enquiry_id, purpose, payload)
    values (v_id, 'parent_receipt', jsonb_build_object(
      'from', p_from, 'to', jsonb_build_array(v_email),
      'subject', 'Your school enquiry ' || v_reference,
      'text', 'The Little Master''s Play Way School received your enquiry.' ||
        E'\nReference ' || v_reference || E'\nContact the school at ' || p_site_url || '/contact'
    ));
  end if;
  return jsonb_build_object('result','created','reference_id',v_reference);
end;
$$;

create function public.claim_school_notifications(p_limit integer)
returns table (id uuid, payload jsonb, attempts integer, lease_id uuid)
language plpgsql volatile security definer set search_path = ''
as $$
begin
  delete from school_private.intake_rate_limits where window_start < now() - interval '1 hour';
  -- Resend retains idempotency keys for 24 hours. Escalate ambiguous sends before that limit.
  update school_private.notification_jobs n
    set state = 'needs_review', outcome = 'idempotency_window_expired', lease_id = null, lease_expires_at = null
    where n.state in ('queued','sending') and n.first_attempt_at <= now() - interval '23 hours'
      and (n.lease_expires_at is null or n.lease_expires_at <= now());
  return query
    with due as (
      select n.id from school_private.notification_jobs n
        where n.next_attempt_at <= now()
          and (n.state = 'queued' or (n.state = 'sending' and n.lease_expires_at <= now()))
        order by n.next_attempt_at, n.id
        limit greatest(0, least(p_limit, 25)) for update skip locked
    )
    update school_private.notification_jobs n set
      state = 'sending', attempts = n.attempts + 1,
      first_attempt_at = coalesce(n.first_attempt_at, now()),
      lease_id = gen_random_uuid(), lease_expires_at = now() + interval '2 minutes'
    from due where n.id = due.id returning n.id, n.payload, n.attempts, n.lease_id;
end;
$$;

create function public.finish_school_notification(
  p_id uuid, p_lease_id uuid, p_state text, p_provider_id text, p_outcome text, p_retry_seconds integer
) returns void language sql volatile security definer set search_path = ''
as $$
  update school_private.notification_jobs set
    state = p_state, provider_id = p_provider_id, outcome = p_outcome,
    next_attempt_at = now() + make_interval(secs => greatest(0, least(p_retry_seconds, 43200))),
    lease_id = null, lease_expires_at = null
  where id = p_id and lease_id = p_lease_id and state = 'sending';
$$;

create function public.enquiry_notification_status(p_enquiry_ids uuid[])
returns table (enquiry_id uuid, purpose text, state text)
language sql stable security definer set search_path = ''
as $$
  select n.enquiry_id, n.purpose, n.state from school_private.notification_jobs n
  where (select public.is_verified_owner()) and n.enquiry_id = any(p_enquiry_ids);
$$;

revoke execute on function public.consume_school_rate_limit(text,integer),
  public.record_school_enquiry(uuid,jsonb,text,text,text), public.claim_school_notifications(integer),
  public.finish_school_notification(uuid,uuid,text,text,text,integer)
from public, anon, authenticated;
grant execute on function public.consume_school_rate_limit(text,integer),
  public.record_school_enquiry(uuid,jsonb,text,text,text), public.claim_school_notifications(integer),
  public.finish_school_notification(uuid,uuid,text,text,text,integer)
to service_role;

revoke execute on function public.enquiry_notification_status(uuid[]) from public, anon;
grant execute on function public.enquiry_notification_status(uuid[]) to authenticated;
