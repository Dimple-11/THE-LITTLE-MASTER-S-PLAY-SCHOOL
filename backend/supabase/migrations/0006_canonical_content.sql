-- Resolve duplicates with the school owner before running this migration.
create unique index school_settings_singleton on public.school_settings ((true));

alter table public.announcements add column expires_at timestamptz;
alter table public.events add column publication_at timestamptz;
alter table public.faqs add column publication_at timestamptz;
alter table public.testimonials add column publication_at timestamptz;
alter table public.page_content add column is_published boolean not null default true,
  add column publication_at timestamptz;

drop policy "Public can view published announcements" on public.announcements;
create policy "Public reads current announcements" on public.announcements for select to anon, authenticated using (
  is_published and published_date <= (now() at time zone 'Asia/Kolkata')::date
    and (expires_at is null or expires_at > now())
);
drop policy "Public can view published events" on public.events;
create policy "Public reads published events" on public.events for select to anon, authenticated using (
  is_published and (publication_at is null or publication_at <= now())
);
drop policy "Public can view published FAQs" on public.faqs;
create policy "Public reads published FAQs" on public.faqs for select to anon, authenticated using (
  is_published and (publication_at is null or publication_at <= now())
);
drop policy "Public can view published testimonials" on public.testimonials;
create policy "Public reads published testimonials" on public.testimonials for select to anon, authenticated using (
  is_published and is_approved and (publication_at is null or publication_at <= now())
);
drop policy "Public can view page content" on public.page_content;
create policy "Public reads published page content" on public.page_content for select to anon, authenticated using (
  is_published and (publication_at is null or publication_at <= now())
);

create function school_private.touch_content()
returns trigger language plpgsql set search_path = ''
as $$
begin
  new.updated_at := clock_timestamp();
  return new;
end;
$$;

alter table public.faqs add column updated_at timestamptz not null default now();
alter table public.testimonials add column updated_at timestamptz not null default now();

do $$
declare
  item text;
begin
  foreach item in array array['school_settings','programs','events','announcements','page_content','faqs','testimonials'] loop
    execute format('create trigger touch_content before update on public.%I for each row execute function school_private.touch_content()', item);
    execute format('create trigger audit_content after insert or update or delete on public.%I for each row execute function school_private.audit_row()', item);
  end loop;
end;
$$;
