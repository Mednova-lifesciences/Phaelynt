create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.organizations (
  id uuid primary key default gen_random_uuid(),
  name text not null check (length(trim(name)) between 1 and 200),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.organization_memberships (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete restrict,
  role text not null check (role in ('administrator', 'regulatory_manager', 'author', 'reviewer', 'viewer')),
  created_at timestamptz not null default now(),
  unique (organization_id, user_id)
);

create index organization_memberships_user_org_idx
  on public.organization_memberships (user_id, organization_id);

create table public.organization_invitations (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations (id) on delete cascade,
  email text not null check (email = lower(trim(email)) and email ~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$'),
  role text not null check (role in ('administrator', 'regulatory_manager', 'author', 'reviewer', 'viewer')),
  invited_by uuid not null references auth.users (id) on delete restrict,
  status text not null default 'pending' check (status in ('pending', 'accepted', 'revoked', 'expired')),
  created_at timestamptz not null default now(),
  expires_at timestamptz not null,
  accepted_at timestamptz,
  revoked_at timestamptz,
  delivery_attempts integer not null default 0 check (delivery_attempts >= 0),
  last_sent_at timestamptz,
  last_delivery_error text,
  check (
    (status in ('pending', 'expired') and accepted_at is null and revoked_at is null)
    or (status = 'accepted' and accepted_at is not null and revoked_at is null)
    or (status = 'revoked' and accepted_at is null and revoked_at is not null)
  )
);

create unique index organization_invitations_pending_email_idx
  on public.organization_invitations (organization_id, email)
  where status = 'pending';
create index organization_invitations_org_status_idx
  on public.organization_invitations (organization_id, status, created_at desc);

create table public.audit_events (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations (id) on delete restrict,
  actor_id uuid references auth.users (id) on delete restrict,
  event_type text not null,
  entity_type text not null,
  entity_id uuid,
  metadata jsonb not null default '{}'::jsonb check (jsonb_typeof(metadata) = 'object'),
  created_at timestamptz not null default now()
);

create index audit_events_org_created_idx on public.audit_events (organization_id, created_at desc);

create table public.platform_bootstrap_state (
  singleton boolean primary key default true check (singleton),
  organization_id uuid references public.organizations (id) on delete restrict,
  initial_admin_user_id uuid references auth.users (id) on delete restrict,
  bootstrapped_at timestamptz,
  check ((organization_id is null and initial_admin_user_id is null and bootstrapped_at is null)
    or (organization_id is not null and initial_admin_user_id is not null and bootstrapped_at is not null))
);

insert into public.platform_bootstrap_state (singleton) values (true);

create function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = pg_catalog.now();
  return new;
end;
$$;

create trigger profiles_set_updated_at
before update on public.profiles
for each row execute function public.set_updated_at();

create trigger organizations_set_updated_at
before update on public.organizations
for each row execute function public.set_updated_at();

create function public.prevent_last_administrator_removal()
returns trigger
language plpgsql
set search_path = ''
as $$
declare
  admin_count integer;
begin
  if old.role = 'administrator' then
    perform 1 from public.organizations where id = old.organization_id for update;
    select pg_catalog.count(*) into admin_count from public.organization_memberships
      where organization_id = old.organization_id and role = 'administrator';
    if admin_count <= 1 then raise exception 'Cannot remove the last organization administrator'; end if;
  end if;
  return old;
end;
$$;

create trigger organization_memberships_keep_last_admin
before delete on public.organization_memberships
for each row execute function public.prevent_last_administrator_removal();

create function public.handle_new_auth_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, display_name) values (new.id, '') on conflict (id) do nothing;
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_auth_user();

create function public.is_org_member(target_organization_id text)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.organization_memberships as membership
    where membership.organization_id::text = target_organization_id
      and membership.user_id = (select auth.uid())
  );
$$;

create function public.has_org_role(target_organization_id text, allowed_roles text[])
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.organization_memberships as membership
    where membership.organization_id::text = target_organization_id
      and membership.user_id = (select auth.uid())
      and membership.role = any (allowed_roles)
  );
$$;

create function public.write_audit_event(
  target_organization_id uuid,
  target_actor_id uuid,
  target_event_type text,
  target_entity_type text,
  target_entity_id uuid,
  target_metadata jsonb default '{}'::jsonb
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  created_event_id uuid;
begin
  insert into public.audit_events (organization_id, actor_id, event_type, entity_type, entity_id, metadata)
  values (target_organization_id, target_actor_id, target_event_type, target_entity_type, target_entity_id,
    coalesce(target_metadata, '{}'::jsonb))
  returning id into created_event_id;
  return created_event_id;
end;
$$;

create function public.prevent_audit_event_mutation()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  raise exception 'Audit events are append-only';
end;
$$;

create trigger audit_events_are_immutable
before update or delete on public.audit_events
for each row execute function public.prevent_audit_event_mutation();

create function public.create_organization_invitation(
  target_organization_id uuid,
  target_email text,
  target_role text,
  expires_in_days integer default 7
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  caller_id uuid := auth.uid();
  normalized_email text := pg_catalog.lower(pg_catalog.btrim(target_email));
  invitation_id uuid;
  expired_invitation_id uuid;
begin
  if auth.role() <> 'authenticated' or caller_id is null then raise exception 'Authentication required' using errcode = '42501'; end if;
  if not public.has_org_role(target_organization_id::text, array['administrator']) then raise exception 'Administrator role required' using errcode = '42501'; end if;
  if pg_catalog.length(normalized_email) > 254 or normalized_email !~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$' then raise exception 'Invalid invitation email'; end if;
  if target_role not in ('administrator', 'regulatory_manager', 'author', 'reviewer', 'viewer') then raise exception 'Invalid invitation role'; end if;
  if expires_in_days < 1 or expires_in_days > 30 then raise exception 'Invitation expiry must be 1 to 30 days'; end if;

  perform 1 from public.organizations where id = target_organization_id for update;
  if not found then raise exception 'Organization not found'; end if;
  if not public.has_org_role(target_organization_id::text, array['administrator']) then raise exception 'Administrator role required' using errcode = '42501'; end if;
  if exists (
    select 1 from auth.users as auth_user
    join public.organization_memberships as membership on membership.user_id = auth_user.id
    where membership.organization_id = target_organization_id and pg_catalog.lower(auth_user.email) = normalized_email
  ) then raise exception 'User is already a member of this organization'; end if;

  update public.organization_invitations
    set status = 'expired'
    where organization_id = target_organization_id and email = normalized_email
      and status = 'pending' and expires_at <= pg_catalog.now()
    returning id into expired_invitation_id;
  if expired_invitation_id is not null then
    perform public.write_audit_event(target_organization_id, caller_id, 'invitation.expired', 'organization_invitation', expired_invitation_id);
  end if;
  if exists (
    select 1 from public.organization_invitations
    where organization_id = target_organization_id and email = normalized_email and status = 'pending'
  ) then raise exception 'A pending invitation already exists'; end if;

  insert into public.organization_invitations (organization_id, email, role, invited_by, expires_at)
  values (target_organization_id, normalized_email, target_role, caller_id, pg_catalog.now() + pg_catalog.make_interval(days => expires_in_days))
  returning id into invitation_id;

  perform public.write_audit_event(target_organization_id, caller_id, 'invitation.created', 'organization_invitation', invitation_id,
    pg_catalog.jsonb_build_object('role', target_role));
  return invitation_id;
end;
$$;

create function public.accept_organization_invitation(target_invitation_id uuid)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  caller_id uuid := auth.uid();
  caller_email text;
  caller_email_verified boolean;
  invitation public.organization_invitations%rowtype;
  membership_id uuid;
begin
  if auth.role() <> 'authenticated' or caller_id is null then raise exception 'Authentication required' using errcode = '42501'; end if;
  select pg_catalog.lower(email), email_confirmed_at is not null into caller_email, caller_email_verified
    from auth.users where id = caller_id;
  if caller_email is null or not caller_email_verified then raise exception 'A verified Auth email is required' using errcode = '42501'; end if;

  select organization_id into invitation.organization_id
    from public.organization_invitations where id = target_invitation_id;
  if not found then raise exception 'Invitation not found'; end if;
  perform 1 from public.organizations where id = invitation.organization_id for update;
  select * into invitation from public.organization_invitations where id = target_invitation_id for update;

  if invitation.status <> 'pending' then raise exception 'Invitation is not pending'; end if;
  if invitation.email <> caller_email then raise exception 'Invitation email does not match verified Auth email' using errcode = '42501'; end if;
  if invitation.expires_at <= pg_catalog.now() then
    update public.organization_invitations set status = 'expired' where id = invitation.id;
    perform public.write_audit_event(invitation.organization_id, caller_id, 'invitation.expired', 'organization_invitation', invitation.id);
    return null;
  end if;
  if exists (select 1 from public.organization_memberships where organization_id = invitation.organization_id and user_id = caller_id) then
    raise exception 'User is already a member of this organization';
  end if;

  insert into public.organization_memberships (organization_id, user_id, role)
  values (invitation.organization_id, caller_id, invitation.role)
  returning id into membership_id;
  update public.organization_invitations set status = 'accepted', accepted_at = pg_catalog.now() where id = invitation.id;
  perform public.write_audit_event(invitation.organization_id, caller_id, 'invitation.accepted', 'organization_invitation', invitation.id,
    pg_catalog.jsonb_build_object('membership_id', membership_id, 'role', invitation.role));
  return membership_id;
end;
$$;

create function public.expire_pending_organization_invitations(target_organization_id uuid)
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  caller_id uuid := auth.uid();
  expired_invitation record;
  expired_count integer := 0;
begin
  if auth.role() <> 'authenticated' or caller_id is null then raise exception 'Authentication required' using errcode = '42501'; end if;
  if not public.has_org_role(target_organization_id::text, array['administrator']) then raise exception 'Administrator role required' using errcode = '42501'; end if;
  perform 1 from public.organizations where id = target_organization_id for update;
  if not public.has_org_role(target_organization_id::text, array['administrator']) then raise exception 'Administrator role required' using errcode = '42501'; end if;

  for expired_invitation in
    update public.organization_invitations
      set status = 'expired'
      where organization_id = target_organization_id and status = 'pending' and expires_at <= pg_catalog.now()
      returning id
  loop
    expired_count := expired_count + 1;
    perform public.write_audit_event(target_organization_id, caller_id, 'invitation.expired', 'organization_invitation', expired_invitation.id);
  end loop;
  return expired_count;
end;
$$;

create function public.record_invitation_delivery(target_invitation_id uuid, target_actor_id uuid, delivered boolean)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  invitation public.organization_invitations%rowtype;
begin
  if auth.role() <> 'service_role' then raise exception 'Service role required' using errcode = '42501'; end if;
  select * into invitation from public.organization_invitations where id = target_invitation_id;
  if not found then raise exception 'Invitation not found'; end if;
  perform 1 from public.organizations where id = invitation.organization_id for update;
  if not exists (select 1 from public.organization_memberships
    where organization_id = invitation.organization_id and user_id = target_actor_id and role = 'administrator') then
    raise exception 'Actor must be an organization administrator' using errcode = '42501';
  end if;
  select * into invitation from public.organization_invitations where id = target_invitation_id for update;
  if invitation.status <> 'pending' or invitation.expires_at <= pg_catalog.now() then raise exception 'Invitation is not pending'; end if;
  update public.organization_invitations
    set delivery_attempts = delivery_attempts + 1,
        last_sent_at = case when delivered then pg_catalog.now() else last_sent_at end,
        last_delivery_error = case when delivered then null else 'email-provider-failure' end
    where id = invitation.id;
  perform public.write_audit_event(invitation.organization_id, target_actor_id,
    case when delivered then 'invitation.email_sent' else 'invitation.email_failed' end,
    'organization_invitation', invitation.id,
    pg_catalog.jsonb_build_object('attempt', invitation.delivery_attempts + 1));
end;
$$;

create function public.revoke_organization_invitation(target_invitation_id uuid)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  caller_id uuid := auth.uid();
  invitation public.organization_invitations%rowtype;
begin
  if auth.role() <> 'authenticated' or caller_id is null then raise exception 'Authentication required' using errcode = '42501'; end if;
  select * into invitation from public.organization_invitations where id = target_invitation_id;
  if not found then raise exception 'Invitation not found'; end if;
  perform 1 from public.organizations where id = invitation.organization_id for update;
  select * into invitation from public.organization_invitations where id = target_invitation_id for update;
  if not public.has_org_role(invitation.organization_id::text, array['administrator']) then raise exception 'Administrator role required' using errcode = '42501'; end if;
  if invitation.status = 'pending' and invitation.expires_at <= pg_catalog.now() then
    update public.organization_invitations set status = 'expired' where id = invitation.id;
    perform public.write_audit_event(invitation.organization_id, caller_id, 'invitation.expired', 'organization_invitation', invitation.id);
    return 'expired';
  end if;
  if invitation.status <> 'pending' then raise exception 'Invitation is not pending'; end if;
  update public.organization_invitations set status = 'revoked', revoked_at = pg_catalog.now() where id = invitation.id;
  perform public.write_audit_event(invitation.organization_id, caller_id, 'invitation.revoked', 'organization_invitation', invitation.id);
  return 'revoked';
end;
$$;

create function public.change_organization_member_role(target_organization_id uuid, target_user_id uuid, target_role text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  caller_id uuid := auth.uid();
  current_role text;
  admin_count integer;
begin
  if auth.role() <> 'authenticated' or caller_id is null then raise exception 'Authentication required' using errcode = '42501'; end if;
  if target_role not in ('administrator', 'regulatory_manager', 'author', 'reviewer', 'viewer') then raise exception 'Invalid membership role'; end if;
  if not public.has_org_role(target_organization_id::text, array['administrator']) then raise exception 'Administrator role required' using errcode = '42501'; end if;
  perform 1 from public.organizations where id = target_organization_id for update;
  if not public.has_org_role(target_organization_id::text, array['administrator']) then raise exception 'Administrator role required' using errcode = '42501'; end if;
  select role into current_role from public.organization_memberships
    where organization_id = target_organization_id and user_id = target_user_id for update;
  if not found then raise exception 'Membership not found'; end if;
  if current_role = 'administrator' and target_role <> 'administrator' then
    select pg_catalog.count(*) into admin_count from public.organization_memberships
      where organization_id = target_organization_id and role = 'administrator';
    if admin_count <= 1 then raise exception 'Cannot remove the last organization administrator'; end if;
  end if;
  update public.organization_memberships set role = target_role
    where organization_id = target_organization_id and user_id = target_user_id;
  perform public.write_audit_event(target_organization_id, caller_id, 'membership.role_changed', 'organization_membership', null,
    pg_catalog.jsonb_build_object('target_user_id', target_user_id, 'previous_role', current_role, 'new_role', target_role));
end;
$$;

create function public.remove_organization_member(target_organization_id uuid, target_user_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  caller_id uuid := auth.uid();
  current_role text;
  admin_count integer;
begin
  if auth.role() <> 'authenticated' or caller_id is null then raise exception 'Authentication required' using errcode = '42501'; end if;
  if not public.has_org_role(target_organization_id::text, array['administrator']) then raise exception 'Administrator role required' using errcode = '42501'; end if;
  perform 1 from public.organizations where id = target_organization_id for update;
  if not public.has_org_role(target_organization_id::text, array['administrator']) then raise exception 'Administrator role required' using errcode = '42501'; end if;
  select role into current_role from public.organization_memberships
    where organization_id = target_organization_id and user_id = target_user_id for update;
  if not found then raise exception 'Membership not found'; end if;
  if current_role = 'administrator' then
    select pg_catalog.count(*) into admin_count from public.organization_memberships
      where organization_id = target_organization_id and role = 'administrator';
    if admin_count <= 1 then raise exception 'Cannot remove the last organization administrator'; end if;
  end if;
  delete from public.organization_memberships where organization_id = target_organization_id and user_id = target_user_id;
  perform public.write_audit_event(target_organization_id, caller_id, 'membership.removed', 'organization_membership', null,
    pg_catalog.jsonb_build_object('target_user_id', target_user_id, 'previous_role', current_role));
end;
$$;

create function public.bootstrap_first_organization(
  target_admin_user_id uuid,
  expected_admin_email text,
  target_organization_name text,
  target_organization_slug text
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  admin_email text;
  admin_verified boolean;
  created_organization_id uuid;
begin
  if auth.role() <> 'service_role' then raise exception 'Service role required' using errcode = '42501'; end if;
  if pg_catalog.length(pg_catalog.btrim(target_organization_name)) not between 1 and 200 then raise exception 'Invalid organization name'; end if;
  if target_organization_slug !~ '^[a-z0-9]+(-[a-z0-9]+)*$' then raise exception 'Invalid organization slug'; end if;

  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended('phaelynt:first-organization-bootstrap', 0));
  perform 1 from public.platform_bootstrap_state where singleton for update;
  if exists (select 1 from public.platform_bootstrap_state where singleton and bootstrapped_at is not null)
    or exists (select 1 from public.organizations) then
    raise exception 'Initial organization bootstrap has already completed';
  end if;
  select pg_catalog.lower(email), email_confirmed_at is not null into admin_email, admin_verified
    from auth.users where id = target_admin_user_id;
  if admin_email is null or expected_admin_email is null
    or pg_catalog.lower(pg_catalog.btrim(expected_admin_email)) <> admin_email or not admin_verified then
    raise exception 'Administrator Auth identity must exist, match the expected email, and be verified' using errcode = '42501';
  end if;

  insert into public.organizations (name, slug)
    values (pg_catalog.btrim(target_organization_name), target_organization_slug)
    returning id into created_organization_id;
  insert into public.organization_memberships (organization_id, user_id, role)
    values (created_organization_id, target_admin_user_id, 'administrator');
  update public.platform_bootstrap_state
    set organization_id = created_organization_id, initial_admin_user_id = target_admin_user_id, bootstrapped_at = pg_catalog.now()
    where singleton;
  perform public.write_audit_event(created_organization_id, null, 'platform.bootstrap_completed', 'organization', created_organization_id,
    pg_catalog.jsonb_build_object('bootstrap', true, 'initial_admin_user_id', target_admin_user_id));
  return created_organization_id;
end;
$$;

revoke all on function public.set_updated_at() from public, anon, authenticated;
revoke all on function public.handle_new_auth_user() from public, anon, authenticated;
revoke all on function public.prevent_audit_event_mutation() from public, anon, authenticated;
revoke all on function public.prevent_last_administrator_removal() from public, anon, authenticated;
revoke all on function public.write_audit_event(uuid, uuid, text, text, uuid, jsonb) from public, anon, authenticated;
revoke all on function public.is_org_member(text) from public, anon;
revoke all on function public.has_org_role(text, text[]) from public, anon;
revoke all on function public.create_organization_invitation(uuid, text, text, integer) from public, anon;
revoke all on function public.accept_organization_invitation(uuid) from public, anon;
revoke all on function public.expire_pending_organization_invitations(uuid) from public, anon;
revoke all on function public.record_invitation_delivery(uuid, uuid, boolean) from public, anon, authenticated;
revoke all on function public.revoke_organization_invitation(uuid) from public, anon;
revoke all on function public.change_organization_member_role(uuid, uuid, text) from public, anon;
revoke all on function public.remove_organization_member(uuid, uuid) from public, anon;
revoke all on function public.bootstrap_first_organization(uuid, text, text, text) from public, anon, authenticated;

grant execute on function public.is_org_member(text) to authenticated;
grant execute on function public.has_org_role(text, text[]) to authenticated;
grant execute on function public.create_organization_invitation(uuid, text, text, integer) to authenticated;
grant execute on function public.accept_organization_invitation(uuid) to authenticated;
grant execute on function public.expire_pending_organization_invitations(uuid) to authenticated;
grant execute on function public.record_invitation_delivery(uuid, uuid, boolean) to service_role;
grant execute on function public.revoke_organization_invitation(uuid) to authenticated;
grant execute on function public.change_organization_member_role(uuid, uuid, text) to authenticated;
grant execute on function public.remove_organization_member(uuid, uuid) to authenticated;
grant execute on function public.bootstrap_first_organization(uuid, text, text, text) to service_role;

revoke all on public.profiles, public.organizations, public.organization_memberships,
  public.organization_invitations, public.audit_events, public.platform_bootstrap_state from anon, authenticated;
grant select on public.profiles to authenticated;
grant update (display_name) on public.profiles to authenticated;
grant select on public.organizations to authenticated;
grant select on public.organization_memberships, public.organization_invitations, public.audit_events to authenticated;

alter table public.profiles enable row level security;
alter table public.organizations enable row level security;
alter table public.organization_memberships enable row level security;
alter table public.organization_invitations enable row level security;
alter table public.audit_events enable row level security;
alter table public.platform_bootstrap_state enable row level security;

create policy profiles_select_self
  on public.profiles for select to authenticated
  using (id = (select auth.uid()));
create policy profiles_update_self
  on public.profiles for update to authenticated
  using (id = (select auth.uid()))
  with check (id = (select auth.uid()));
create policy organizations_select_members
  on public.organizations for select to authenticated
  using (public.is_org_member(id::text));
create policy memberships_select_self_or_admin
  on public.organization_memberships for select to authenticated
  using (user_id = (select auth.uid()) or public.has_org_role(organization_id::text, array['administrator']));
create policy invitations_select_admin
  on public.organization_invitations for select to authenticated
  using (public.has_org_role(organization_id::text, array['administrator']));
create policy audit_events_select_admins
  on public.audit_events for select to authenticated
  using (public.has_org_role(organization_id::text, array['administrator', 'regulatory_manager']));

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('source-documents', 'source-documents', false, 52428800, array[
    'application/pdf',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    'application/vnd.ms-excel',
    'text/csv',
    'text/plain'
  ]),
  ('report-exports', 'report-exports', false, 52428800, array[
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'application/pdf', 'application/zip'
  ]),
  ('qc-packages', 'qc-packages', false, 52428800, array['application/zip', 'application/json'])
on conflict (id) do update
  set name = excluded.name,
      public = false,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

-- Remove only policy names owned by this project. Review other applicable policies with the preflight query.
drop policy if exists source_documents_read_org on storage.objects;
drop policy if exists source_documents_upload_org on storage.objects;
drop policy if exists report_exports_read_org on storage.objects;
drop policy if exists report_exports_upload_org on storage.objects;

create policy source_documents_read_org
  on storage.objects for select to authenticated
  using (bucket_id = 'source-documents' and public.is_org_member((storage.foldername(name))[1]));
create policy source_documents_upload_org
  on storage.objects for insert to authenticated
  with check (
    bucket_id = 'source-documents'
    and public.has_org_role((storage.foldername(name))[1], array['administrator', 'regulatory_manager', 'author'])
  );
create policy report_exports_read_org
  on storage.objects for select to authenticated
  using (bucket_id in ('report-exports', 'qc-packages') and public.is_org_member((storage.foldername(name))[1]));
create policy report_exports_upload_org
  on storage.objects for insert to authenticated
  with check (
    bucket_id in ('report-exports', 'qc-packages')
    and public.has_org_role((storage.foldername(name))[1], array['administrator', 'regulatory_manager', 'author'])
  );
