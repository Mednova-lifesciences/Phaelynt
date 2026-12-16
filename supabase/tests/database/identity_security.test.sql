create extension if not exists pgtap with schema extensions;

begin;
select extensions.plan(38);

insert into auth.users (id, aud, role, email, encrypted_password, email_confirmed_at, raw_app_meta_data, raw_user_meta_data)
values
  ('10000000-0000-4000-8000-000000000001', 'authenticated', 'authenticated', 'admin-a@example.test', '', now(), '{"provider":"email","providers":["email"]}', '{"full_name":"Unverified profile metadata"}'),
  ('10000000-0000-4000-8000-000000000002', 'authenticated', 'authenticated', 'admin-b@example.test', '', now(), '{"provider":"email","providers":["email"]}', '{}'),
  ('10000000-0000-4000-8000-000000000003', 'authenticated', 'authenticated', 'author@example.test', '', now(), '{"provider":"email","providers":["email"]}', '{}'),
  ('10000000-0000-4000-8000-000000000004', 'authenticated', 'authenticated', 'reviewer@example.test', '', now(), '{"provider":"email","providers":["email"]}', '{}'),
  ('10000000-0000-4000-8000-000000000005', 'authenticated', 'authenticated', 'viewer@example.test', '', now(), '{"provider":"email","providers":["email"]}', '{}'),
  ('10000000-0000-4000-8000-000000000006', 'authenticated', 'authenticated', 'invited@example.test', '', now(), '{"provider":"email","providers":["email"]}', '{}'),
  ('10000000-0000-4000-8000-000000000007', 'authenticated', 'authenticated', 'other-org@example.test', '', now(), '{"provider":"email","providers":["email"]}', '{}');

set local role service_role;
select set_config('request.jwt.claim.role', 'service_role', true);
select extensions.lives_ok(
  $$select public.bootstrap_first_organization(
    '10000000-0000-4000-8000-000000000001', 'admin-a@example.test', 'Bootstrapped test org', 'bootstrap-test'
  )$$,
  'service role creates the initial organization for a verified matching Auth user'
);
select extensions.ok(
  (select organization_id is not null and initial_admin_user_id = '10000000-0000-4000-8000-000000000001' and bootstrapped_at is not null
   from public.platform_bootstrap_state where singleton),
  'bootstrap state records its initial administrator and completion time'
);
select extensions.throws_ok(
  $$select public.bootstrap_first_organization(
    '10000000-0000-4000-8000-000000000002', 'admin-b@example.test', 'Second org', 'second-bootstrap'
  )$$,
  'Initial organization bootstrap has already completed',
  'repeat bootstrap is rejected'
);
reset role;

insert into public.organizations (id, name, slug) values
  ('20000000-0000-4000-8000-000000000001', 'Phaelynt test organization', 'phaelynt-test'),
  ('20000000-0000-4000-8000-000000000002', 'Isolated test organization', 'isolated-test'),
  ('20000000-0000-4000-8000-000000000003', 'Single administrator test organization', 'single-admin-test');

insert into public.organization_memberships (organization_id, user_id, role) values
  ('20000000-0000-4000-8000-000000000001', '10000000-0000-4000-8000-000000000001', 'administrator'),
  ('20000000-0000-4000-8000-000000000001', '10000000-0000-4000-8000-000000000002', 'administrator'),
  ('20000000-0000-4000-8000-000000000001', '10000000-0000-4000-8000-000000000003', 'author'),
  ('20000000-0000-4000-8000-000000000001', '10000000-0000-4000-8000-000000000004', 'reviewer'),
  ('20000000-0000-4000-8000-000000000001', '10000000-0000-4000-8000-000000000005', 'viewer'),
  ('20000000-0000-4000-8000-000000000002', '10000000-0000-4000-8000-000000000007', 'viewer'),
  ('20000000-0000-4000-8000-000000000003', '10000000-0000-4000-8000-000000000001', 'administrator');

insert into public.organization_invitations (id, organization_id, email, role, invited_by, expires_at, status, accepted_at, revoked_at)
values
  ('30000000-0000-4000-8000-000000000001', '20000000-0000-4000-8000-000000000001', 'different@example.test', 'author', '10000000-0000-4000-8000-000000000001', now() + interval '1 day', 'pending', null, null),
  ('30000000-0000-4000-8000-000000000002', '20000000-0000-4000-8000-000000000001', 'author@example.test', 'reviewer', '10000000-0000-4000-8000-000000000001', now() - interval '1 day', 'pending', null, null),
  ('30000000-0000-4000-8000-000000000003', '20000000-0000-4000-8000-000000000001', 'revoked@example.test', 'viewer', '10000000-0000-4000-8000-000000000001', now() + interval '1 day', 'revoked', null, now()),
  ('30000000-0000-4000-8000-000000000004', '20000000-0000-4000-8000-000000000001', 'accepted@example.test', 'viewer', '10000000-0000-4000-8000-000000000001', now() + interval '1 day', 'accepted', now(), null),
  ('30000000-0000-4000-8000-000000000005', '20000000-0000-4000-8000-000000000001', 'invited@example.test', 'reviewer', '10000000-0000-4000-8000-000000000001', now() + interval '1 day', 'pending', null, null);

insert into storage.objects (bucket_id, name) values
  ('source-documents', '20000000-0000-4000-8000-000000000002/psur/doc-other/source.pdf');

select extensions.ok(
  not has_table_privilege('authenticated', 'public.organization_memberships', 'INSERT'),
  'authenticated role cannot directly insert memberships'
);
select extensions.ok(
  not has_table_privilege('authenticated', 'public.organization_memberships', 'UPDATE'),
  'authenticated role cannot directly change membership roles or ownership'
);
select extensions.ok(
  not has_table_privilege('authenticated', 'public.organization_memberships', 'DELETE'),
  'authenticated role cannot directly delete memberships'
);
select extensions.ok(
  not has_function_privilege('authenticated', 'public.bootstrap_first_organization(uuid,text,text,text)', 'EXECUTE'),
  'authenticated role cannot execute first-organization bootstrap'
);
select extensions.ok(
  has_function_privilege('service_role', 'public.bootstrap_first_organization(uuid,text,text,text)', 'EXECUTE'),
  'service_role can execute first-organization bootstrap'
);
select extensions.ok(
  not has_table_privilege('authenticated', 'public.organizations', 'INSERT'),
  'authenticated role cannot create organizations directly'
);
select extensions.ok(
  has_column_privilege('authenticated', 'public.profiles', 'display_name', 'UPDATE'),
  'authenticated role can update display_name'
);
select extensions.ok(
  not has_column_privilege('authenticated', 'public.profiles', 'created_at', 'UPDATE'),
  'authenticated role cannot update profile creation timestamp'
);
select extensions.is(
  (select display_name from public.profiles where id = '10000000-0000-4000-8000-000000000001'),
  '',
  'profile trigger does not trust user-supplied metadata as a verified display name'
);

set local role anon;
select set_config('request.jwt.claim.role', 'anon', true);
select set_config('request.jwt.claims', '{"role":"anon"}', true);
select extensions.throws_ok(
  $$select id from public.organizations$$,
  'anonymous users cannot read organization records'
);
reset role;

set local role authenticated;
select set_config('request.jwt.claim.role', 'authenticated', true);
select set_config('request.jwt.claim.sub', '10000000-0000-4000-8000-000000000003', true);
select set_config('request.jwt.claims', '{"sub":"10000000-0000-4000-8000-000000000003","role":"authenticated","email":"author@example.test"}', true);

select extensions.is(
  (select count(*)::integer from public.organization_memberships),
  1,
  'user sees only their own membership in their organization'
);
select extensions.is(
  (select count(*)::integer from public.organizations),
  1,
  'user sees only organizations where they hold a membership'
);
select extensions.is(
  (select count(*)::integer from public.profiles),
  1,
  'user can read only their own profile'
);
select extensions.throws_ok(
  $$insert into public.organization_memberships (organization_id, user_id, role) values ('20000000-0000-4000-8000-000000000002', '10000000-0000-4000-8000-000000000003', 'administrator')$$,
  'ordinary author cannot directly assign an administrator role'
);
select extensions.throws_ok(
  $$select public.create_organization_invitation('20000000-0000-4000-8000-000000000001', 'new@example.test', 'administrator', 7)$$,
  'non-administrator cannot create invitations'
);
select extensions.throws_ok(
  $$select public.accept_organization_invitation('30000000-0000-4000-8000-000000000001')$$,
  'invitation cannot be accepted by an account with a different verified email'
);

select extensions.is(
  public.accept_organization_invitation('30000000-0000-4000-8000-000000000002'),
  null::uuid,
  'expired invitation returns no membership'
);
select extensions.is(
  (select status from public.organization_invitations where id = '30000000-0000-4000-8000-000000000002'),
  'expired',
  'expired invitation state is persisted'
);
select extensions.throws_ok(
  $$select public.accept_organization_invitation('30000000-0000-4000-8000-000000000003')$$,
  'revoked invitation cannot be accepted'
);
select extensions.throws_ok(
  $$select public.accept_organization_invitation('30000000-0000-4000-8000-000000000004')$$,
  'accepted invitation cannot be reused'
);

select set_config('request.jwt.claim.sub', '10000000-0000-4000-8000-000000000006', true);
select set_config('request.jwt.claims', '{"sub":"10000000-0000-4000-8000-000000000006","role":"authenticated","email":"invited@example.test"}', true);
select extensions.lives_ok(
  $$select public.accept_organization_invitation('30000000-0000-4000-8000-000000000005')$$,
  'verified matching invitee can accept a pending invitation'
);
select extensions.is(
  (select role from public.organization_memberships where organization_id = '20000000-0000-4000-8000-000000000001' and user_id = '10000000-0000-4000-8000-000000000006'),
  'reviewer',
  'accepted invitee receives only the invited role'
);

select set_config('request.jwt.claim.sub', '10000000-0000-4000-8000-000000000003', true);
select set_config('request.jwt.claims', '{"sub":"10000000-0000-4000-8000-000000000003","role":"authenticated","email":"author@example.test"}', true);
select extensions.is(
  (select count(*)::integer from storage.objects where bucket_id = 'source-documents'),
  0,
  'organization member cannot list another organization source objects'
);
select set_config('request.jwt.claim.sub', '10000000-0000-4000-8000-000000000004', true);
select set_config('request.jwt.claims', '{"sub":"10000000-0000-4000-8000-000000000004","role":"authenticated","email":"reviewer@example.test"}', true);
select extensions.is(
  (select count(*)::integer from storage.objects where bucket_id = 'source-documents'),
  0,
  'reviewer can list only objects in their organization'
);
select set_config('request.jwt.claim.sub', '10000000-0000-4000-8000-000000000005', true);
select set_config('request.jwt.claims', '{"sub":"10000000-0000-4000-8000-000000000005","role":"authenticated","email":"viewer@example.test"}', true);
select extensions.throws_ok(
  $$insert into storage.objects (bucket_id, name) values ('source-documents', '20000000-0000-4000-8000-000000000001/psur/doc-viewer/viewer.pdf')$$,
  'viewer cannot upload source documents'
);
select set_config('request.jwt.claim.sub', '10000000-0000-4000-8000-000000000003', true);
select set_config('request.jwt.claims', '{"sub":"10000000-0000-4000-8000-000000000003","role":"authenticated","email":"author@example.test"}', true);
select extensions.lives_ok(
  $$insert into storage.objects (bucket_id, name) values ('source-documents', '20000000-0000-4000-8000-000000000001/psur/doc-author/author.pdf')$$,
  'author can upload within their organization path'
);
select extensions.is(
  (with updated as (
    update storage.objects set metadata = '{"overwritten":true}'::jsonb
    where bucket_id = 'source-documents' and name = '20000000-0000-4000-8000-000000000001/psur/doc-author/author.pdf'
    returning id
  ) select count(*)::integer from updated),
  0,
  'author cannot overwrite an original source object'
);
select extensions.is(
  (with deleted as (
    delete from storage.objects
    where bucket_id = 'source-documents' and name = '20000000-0000-4000-8000-000000000001/psur/doc-author/author.pdf'
    returning id
  ) select count(*)::integer from deleted),
  0,
  'author cannot delete an original source object'
);

select set_config('request.jwt.claim.sub', '10000000-0000-4000-8000-000000000001', true);
select set_config('request.jwt.claims', '{"sub":"10000000-0000-4000-8000-000000000001","role":"authenticated","email":"admin-a@example.test"}', true);
select extensions.throws_ok(
  $$select public.remove_organization_member('20000000-0000-4000-8000-000000000003', '10000000-0000-4000-8000-000000000001')$$,
  'administrator cannot remove their own last administrator membership'
);
select extensions.throws_ok(
  $$select public.change_organization_member_role('20000000-0000-4000-8000-000000000003', '10000000-0000-4000-8000-000000000001', 'viewer')$$,
  'administrator cannot demote their own last administrator membership'
);
select extensions.is(
  (select count(*)::integer from public.organization_memberships where organization_id = '20000000-0000-4000-8000-000000000003' and role = 'administrator'),
  1,
  'last administrator remains after rejected removal'
);
select extensions.lives_ok(
  $$select public.remove_organization_member('20000000-0000-4000-8000-000000000001', '10000000-0000-4000-8000-000000000002')$$,
  'administrator can remove another admin when one remains'
);
select extensions.is(
  (select count(*)::integer from public.organization_memberships where organization_id = '20000000-0000-4000-8000-000000000001' and role = 'administrator'),
  1,
  'organization retains one administrator after allowed removal'
);
select extensions.throws_ok(
  $$update public.organization_memberships set role = 'viewer' where organization_id = '20000000-0000-4000-8000-000000000003' and user_id = '10000000-0000-4000-8000-000000000001'$$,
  'direct administrator demotion is not granted'
);
select extensions.throws_ok(
  $$update public.audit_events set event_type = 'tampered' where organization_id = '20000000-0000-4000-8000-000000000001'$$,
  'ordinary member cannot alter audit events'
);

select * from extensions.finish();
rollback;
