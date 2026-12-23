-- Run against a freshly migrated local test database with seed.sql applied.
begin;

insert into auth.users (id,email) values
  ('00000000-0000-4000-8000-000000000001','owner-release@example.test'),
  ('00000000-0000-4000-8000-000000000002','admissions-release@example.test'),
  ('00000000-0000-4000-8000-000000000003','editor-release@example.test'),
  ('00000000-0000-4000-8000-000000000004','inactive-release@example.test');
insert into public.admins (auth_user_id,email,full_name,role,is_active) values
  ('00000000-0000-4000-8000-000000000001','owner-release@example.test','Owner Test','owner',true),
  ('00000000-0000-4000-8000-000000000002','admissions-release@example.test','Admissions Test','admissions',true),
  ('00000000-0000-4000-8000-000000000003','editor-release@example.test','Editor Test','editor',true),
  ('00000000-0000-4000-8000-000000000004','inactive-release@example.test','Inactive Test','owner',false);

select set_config('request.jwt.claims','{"sub":"00000000-0000-4000-8000-000000000004","aal":"aal2"}',true);
set local role authenticated;
do $$
begin
  assert public.current_staff_role() is null;
  assert (select count(*) = 0 from public.admins);
  assert (select count(*) = 0 from public.admission_enquiries);
end;
$$;
reset role;
select set_config('request.jwt.claims','{}',true);

set local role anon;
do $$
begin
  assert (select count(*) = 1 from public.school_settings);
  assert not has_table_privilege('public.admission_enquiries','insert');
  assert not has_table_privilege('public.admission_enquiries','select');
  assert not has_function_privilege('public.record_school_enquiry(uuid,jsonb,text,text,text)','execute');
  assert not has_function_privilege('public.get_school_media(uuid,uuid)','execute');
end;
$$;
reset role;

do $$
declare
  v_admission jsonb := '{"kind":"admission","parent_name":"Test Parent","phone":"9999999999","email":"parent-release@example.test","interested_class":"UKG","child_age_group":"4.5 to 5.5 Years"}';
  v_contact jsonb := '{"kind":"contact","parent_name":"Test Contact","phone":"9999999999","message":"Synthetic contact message"}';
  v_first jsonb;
  v_replay jsonb;
  v_job record;
  v_id uuid;
begin
  assert public.consume_school_rate_limit('test:bucket',1);
  assert not public.consume_school_rate_limit('test:bucket',1);
  v_first := public.record_school_enquiry('00000000-0000-4000-8000-000000000011',v_admission,'from@example.test','to@example.test','https://example.test');
  assert v_first->>'result' = 'created';
  select id into strict v_id from public.admission_enquiries where reference_id = v_first->>'reference_id';
  assert (select count(*) = 2 from school_private.notification_jobs where enquiry_id = v_id);
  update public.school_settings set is_admission_open = false;
  v_replay := public.record_school_enquiry('00000000-0000-4000-8000-000000000011',v_admission,'from@example.test','to@example.test','https://example.test');
  assert v_replay->>'result' = 'replayed' and v_replay->>'reference_id' = v_first->>'reference_id';
  assert public.record_school_enquiry('00000000-0000-4000-8000-000000000011',
    v_admission || '{"parent_name":"Changed"}','from@example.test','to@example.test','https://example.test')->>'result' = 'conflict';
  assert public.record_school_enquiry('00000000-0000-4000-8000-000000000012',
    v_admission,'from@example.test','to@example.test','https://example.test')->>'result' = 'closed';
  assert public.record_school_enquiry('00000000-0000-4000-8000-000000000013',
    v_contact,'from@example.test','to@example.test','https://example.test')->>'result' = 'created';
  assert (select kind = 'contact' and child_age_group is null and interested_class is null
    from public.admission_enquiries where request_id = '00000000-0000-4000-8000-000000000013');
  select * into strict v_job from public.claim_school_notifications(1);
  perform public.finish_school_notification(v_job.id,gen_random_uuid(),'accepted','wrong-lease','ignored',0);
  assert (select state = 'sending' from school_private.notification_jobs where id = v_job.id);
  perform public.finish_school_notification(v_job.id,v_job.lease_id,'accepted','test-mail','provider_accepted',0);
  assert (select state = 'accepted' and provider_id = 'test-mail' from school_private.notification_jobs where id = v_job.id);
end;
$$;

select set_config('request.jwt.claims','{"sub":"00000000-0000-4000-8000-000000000001","aal":"aal1"}',true);
set local role authenticated;
do $$
begin
  assert public.current_staff_role() = 'owner';
  assert not public.is_verified_owner();
  assert (select count(*) = 0 from public.admission_enquiries);
  update public.school_settings set is_admission_open = true;
  assert not found;
end;
$$;
select set_config('request.jwt.claims','{"sub":"00000000-0000-4000-8000-000000000001","aal":"aal2"}',true);
do $$
begin
  assert public.is_verified_owner();
  assert (select count(*) = 2 from public.admission_enquiries);
  update public.admission_enquiries set assigned_to =
    (select id from public.admins where auth_user_id = '00000000-0000-4000-8000-000000000002')
    where kind = 'admission';
  assert found;
  begin
    update public.admins set is_active = false where auth_user_id = '00000000-0000-4000-8000-000000000001';
    raise exception 'The last active owner was removed';
  exception when check_violation then null;
  end;
end;
$$;
select set_config('request.jwt.claims','{"sub":"00000000-0000-4000-8000-000000000002","aal":"aal1"}',true);
do $$
begin
  assert (select count(*) = 1 from public.admission_enquiries);
  update public.admission_enquiries set status = 'contacted', internal_notes = 'Synthetic note', next_follow_up_at = now() + interval '1 day';
  assert found;
  begin
    update public.admission_enquiries set assigned_to = null;
    raise exception 'Admissions staff changed assignment';
  exception when insufficient_privilege then null;
  end;
end;
$$;
select set_config('request.jwt.claims','{"sub":"00000000-0000-4000-8000-000000000003","aal":"aal2"}',true);
do $$
begin
  assert (select count(*) = 0 from public.admission_enquiries);
  assert not public.is_verified_owner();
  assert not has_table_privilege('public.gallery','insert');
end;
$$;
reset role;
select set_config('request.jwt.claims','{}',true);

do $$
declare
  v_owner uuid := '00000000-0000-4000-8000-000000000001';
  v_editor uuid := '00000000-0000-4000-8000-000000000003';
  v_fields jsonb := '{"category_slug":"school-moments","title":"Synthetic image","alt_text":"A test placeholder","source":"Internal test","permission_reference":"SYNTHETIC","focal_x":0.5,"focal_y":0.5}';
  v_id uuid;
  v_draft_result jsonb;
  v_display jsonb := '{"version":1234567,"width":800,"height":600,"image_url":"https://example.test/photo","image_url_400":"https://example.test/photo400"}';
  v_gallery_id uuid;
  v_cleanup record;
begin
  v_id := public.create_school_media(v_editor,v_fields);
  assert v_id is not null;
  assert (select count(*) = 0 from public.gallery where is_published);
  assert (select state = 'draft' and permission_reference is null from public.get_school_media(v_editor,v_id));
  assert (select state = 'draft' and permission_reference = 'SYNTHETIC' from public.get_school_media(v_owner,v_id));
  assert public.finalize_school_media(v_editor,v_id,'{"asset_id":"synthetic-release","version":123,"format":"jpg","width":800,"height":600}') = 'review';
  begin
    perform public.begin_school_media_publish(v_editor,v_id);
    raise exception 'Editor obtained publication approval';
  exception when insufficient_privilege then null;
  end;
  v_draft_result := public.begin_school_media_publish(v_owner,v_id);
  assert v_draft_result->>'result' = 'reserved';
  assert public.finish_school_media_publish(v_owner,v_id,gen_random_uuid(),v_display) is null;
  v_gallery_id := public.finish_school_media_publish(v_owner,v_id,(v_draft_result->>'token')::uuid,v_display);
  assert (select is_published from public.gallery where id = v_gallery_id);
  execute 'set local role anon';
  assert (select count(*) = 1 from public.gallery where id = v_gallery_id);
  execute 'reset role';
  assert public.withdraw_school_media(v_owner,v_id) = 'pending';
  assert not (select is_published from public.gallery where id = v_gallery_id);
  execute 'set local role anon';
  assert (select count(*) = 0 from public.gallery where id = v_gallery_id);
  execute 'reset role';
  select * into strict v_cleanup from public.claim_school_media_cleanup(1);
  assert v_cleanup.delivery_type = 'upload' and cardinality(v_cleanup.verify_urls) = 2;
  perform public.finish_school_media_cleanup(v_cleanup.id,v_cleanup.lease_id,true,0);
end;
$$;

rollback;
