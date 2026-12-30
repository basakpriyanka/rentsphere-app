-- RentSphere authorization: helper functions, business-rule triggers, RLS and storage policies.
-- Run after schema.sql. auth.uid() is null in the SQL editor, so trusted maintenance bypasses the guards.

create or replace function public.my_role() returns text language sql stable security definer set search_path = public as
$$ select role from profiles where id = auth.uid() and is_active $$;
create or replace function public.is_admin() returns boolean language sql stable security definer set search_path = public as
$$ select coalesce(my_role() = 'admin', false) $$;
create or replace function public.owns_property(p uuid) returns boolean language sql stable security definer set search_path = public as
$$ select exists (select 1 from properties where id = p and owner_id = auth.uid()) and coalesce(my_role() = 'owner', false) $$;
create or replace function public.related_to_property(p uuid) returns boolean language sql stable security definer set search_path = public as
$$ select exists (select 1 from rental_applications where property_id = p and tenant_id = auth.uid())
       or exists (select 1 from visit_requests where property_id = p and tenant_id = auth.uid())
       or exists (select 1 from rental_agreements where property_id = p and tenant_id = auth.uid())
       or exists (select 1 from favourites where property_id = p and tenant_id = auth.uid()) $$;
create or replace function public.is_listed(p uuid) returns boolean language sql stable security definer set search_path = public as
$$ select exists (select 1 from properties where id = p and verification = 'verified' and not is_archived) $$;

-- Owner name is public; phone only for signed-in users.
create or replace function public.get_owner_contact(p_owner uuid)
returns table (full_name text, phone text) language sql stable security definer set search_path = public as
$$ select pr.full_name, case when auth.uid() is null then null else pr.phone end
   from profiles pr where pr.id = p_owner and pr.role = 'owner' $$;

create or replace function public.notify(p_user uuid, p_title text, p_body text, p_link text)
returns void language sql security definer set search_path = public as
$$ insert into notifications (user_id, title, body, link) values (p_user, p_title, p_body, p_link) $$;
revoke execute on function public.notify(uuid,text,text,text) from public, anon, authenticated;

create or replace function public.touch_updated_at() returns trigger language plpgsql as
$$ begin new.updated_at = now(); return new; end $$;
do $$ declare t text; begin
  foreach t in array array['profiles','properties','rental_applications','visit_requests','rental_agreements','maintenance_requests','reports'] loop
    execute format('create trigger touch_%1$s before update on public.%1$s for each row execute function public.touch_updated_at()', t);
  end loop; end $$;

-- New auth user -> profile. Public sign-up can never produce an administrator.
create or replace function public.handle_new_user() returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into profiles (id, full_name, email, phone, role) values (
    new.id,
    coalesce(nullif(new.raw_user_meta_data->>'full_name',''), 'New user'),
    new.email,
    coalesce(new.raw_user_meta_data->>'phone',''),
    case when new.raw_user_meta_data->>'role' = 'owner' then 'owner' else 'tenant' end);
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users for each row execute function public.handle_new_user();

create or replace function public.guard_profile() returns trigger language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null or is_admin() then
    if auth.uid() = old.id and (new.role <> old.role or not new.is_active) then
      raise exception 'Administrators cannot demote or deactivate themselves';
    end if;
    return new;
  end if;
  if new.id <> old.id or new.role <> old.role or new.is_active <> old.is_active or new.email <> old.email then
    raise exception 'You cannot change your role, status or email';
  end if;
  return new;
end $$;
create trigger guard_profile before update on public.profiles for each row execute function public.guard_profile();

create or replace function public.guard_property() returns trigger language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null or is_admin() then return new; end if;
  if tg_op = 'INSERT' then
    new.verification = 'pending'; new.is_archived = false;
  else
    if new.owner_id <> old.owner_id then raise exception 'Ownership cannot be changed'; end if;
    if new.verification <> old.verification then raise exception 'Only an administrator can verify listings'; end if;
    if old.is_archived and not new.is_archived then raise exception 'Archived listings cannot be restored'; end if;
    if (new.title, new.description, new.address) is distinct from (old.title, old.description, old.address) then
      new.verification = 'pending';
    end if;
    if new.availability <> 'rented' and exists (select 1 from rental_agreements where property_id = old.id and status = 'active') then
      raise exception 'End the active agreement before changing availability';
    end if;
  end if;
  return new;
end $$;
create trigger guard_property before insert or update on public.properties for each row execute function public.guard_property();

create or replace function public.guard_application() returns trigger language plpgsql security definer set search_path = public as $$
declare p properties;
begin
  select * into p from properties where id = new.property_id;
  if tg_op = 'INSERT' then
    if auth.uid() is not null then
      if p.verification <> 'verified' or p.availability <> 'available' or p.is_archived then
        raise exception 'This property is not accepting applications';
      end if;
      if new.move_in_date < current_date then raise exception 'Move-in date cannot be in the past'; end if;
      new.status = 'pending';
    end if;
  elsif auth.uid() is not null then
    if to_jsonb(new) - 'status' - 'updated_at' <> to_jsonb(old) - 'status' - 'updated_at' then
      raise exception 'Only the status can be changed';
    end if;
    if not ((old.status = 'pending' and new.status in ('under_review','approved','rejected'))
         or (old.status = 'under_review' and new.status in ('approved','rejected'))) then
      raise exception 'Invalid status change';
    end if;
  end if;
  return new;
end $$;
create trigger guard_application before insert or update on public.rental_applications for each row execute function public.guard_application();

create or replace function public.notify_application() returns trigger language plpgsql security definer set search_path = public as $$
declare p properties;
begin
  select * into p from properties where id = new.property_id;
  if tg_op = 'INSERT' then
    perform notify(p.owner_id, 'New rental application', new.full_name || ' applied for ' || p.title, '/owner/applications');
  elsif new.status <> old.status then
    perform notify(new.tenant_id, 'Application ' || replace(new.status,'_',' '), p.title, '/tenant/applications');
  end if;
  return new;
end $$;
create trigger notify_application after insert or update on public.rental_applications for each row execute function public.notify_application();

create or replace function public.guard_visit() returns trigger language plpgsql security definer set search_path = public as $$
declare p properties;
begin
  select * into p from properties where id = new.property_id;
  if auth.uid() is null then return new; end if;
  if tg_op = 'INSERT' then
    if p.verification <> 'verified' or p.is_archived or p.availability <> 'available' then
      raise exception 'Visits are not available for this property';
    end if;
    if new.preferred_date < current_date then raise exception 'Visit date cannot be in the past'; end if;
    new.status = 'pending'; new.proposed_date = null; new.proposed_time = null;
  elsif new.tenant_id = auth.uid() then
    -- Tenant: cancel, or accept the owner's proposed slot.
    if old.status = 'rescheduled' and new.status = 'accepted' then
      new.preferred_date = old.proposed_date; new.preferred_time = old.proposed_time;
      new.property_id = old.property_id; new.tenant_id = old.tenant_id; new.message = old.message;
    elsif new.status = 'cancelled' and old.status in ('pending','accepted','rescheduled')
      and to_jsonb(new) - 'status' - 'updated_at' = to_jsonb(old) - 'status' - 'updated_at' then null;
    else raise exception 'Invalid visit update';
    end if;
  else
    if to_jsonb(new) - array['status','updated_at','proposed_date','proposed_time']
       <> to_jsonb(old) - array['status','updated_at','proposed_date','proposed_time'] then
      raise exception 'Owners can only respond to a visit';
    end if;
    if old.status not in ('pending','rescheduled') or new.status not in ('accepted','rejected','rescheduled') then
      raise exception 'Invalid visit update';
    end if;
    if new.status = 'rescheduled' and new.proposed_date < current_date then raise exception 'Proposed date is in the past'; end if;
  end if;
  return new;
end $$;
create trigger guard_visit before insert or update on public.visit_requests for each row execute function public.guard_visit();

create or replace function public.notify_visit() returns trigger language plpgsql security definer set search_path = public as $$
declare p properties;
begin
  select * into p from properties where id = new.property_id;
  if tg_op = 'INSERT' then
    perform notify(p.owner_id, 'New visit request', p.title, '/owner/visits');
  elsif new.status <> old.status then
    if auth.uid() = new.tenant_id then perform notify(p.owner_id, 'Visit ' || new.status, p.title, '/owner/visits');
    else perform notify(new.tenant_id, 'Visit ' || new.status, p.title, '/tenant/visits'); end if;
  end if;
  return new;
end $$;
create trigger notify_visit after insert or update on public.visit_requests for each row execute function public.notify_visit();

-- Parties, names and address are copied from the database, never trusted from the client.
create or replace function public.guard_agreement() returns trigger language plpgsql security definer set search_path = public as $$
declare a rental_applications; p properties;
begin
  if tg_op = 'UPDATE' then
    if auth.uid() is not null and (old.status <> 'active' or new.status <> 'ended'
       or to_jsonb(new) - 'status' - 'updated_at' <> to_jsonb(old) - 'status' - 'updated_at') then
      raise exception 'An agreement can only be ended';
    end if;
    return new;
  end if;
  select * into a from rental_applications where id = new.application_id;
  if a.id is null or a.status <> 'approved' then raise exception 'The application is not approved'; end if;
  select * into p from properties where id = a.property_id;
  new.property_id = p.id; new.tenant_id = a.tenant_id; new.owner_id = p.owner_id;
  new.tenant_name = a.full_name;
  new.owner_name = (select full_name from profiles where id = p.owner_id);
  new.property_address = p.address || ', ' || p.area || ', ' || p.city;
  new.status = 'active';
  return new;
end $$;
create trigger guard_agreement before insert or update on public.rental_agreements for each row execute function public.guard_agreement();

create or replace function public.after_agreement() returns trigger language plpgsql security definer set search_path = public as $$
begin
  if tg_op = 'INSERT' then
    update properties set availability = 'rented' where id = new.property_id;
    perform notify(new.tenant_id, 'Rental agreement ready', new.property_address, '/tenant/agreements');
  elsif new.status = 'ended' and old.status = 'active' then
    update properties set availability = 'available' where id = new.property_id;
    perform notify(new.tenant_id, 'Agreement ended', new.property_address, '/tenant/agreements');
  end if;
  return new;
end $$;
create trigger after_agreement after insert or update on public.rental_agreements for each row execute function public.after_agreement();

create or replace function public.guard_maintenance() returns trigger language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then return new; end if;
  if tg_op = 'INSERT' then
    if not exists (select 1 from rental_agreements where property_id = new.property_id and tenant_id = new.tenant_id and status = 'active') then
      raise exception 'You can only report issues for a property you currently rent';
    end if;
    if new.image_path is not null and split_part(new.image_path,'/',1) <> auth.uid()::text then
      raise exception 'Invalid attachment';
    end if;
    new.status = 'submitted';
  elsif to_jsonb(new) - 'status' - 'updated_at' <> to_jsonb(old) - 'status' - 'updated_at' then
    raise exception 'Only the status can be changed';
  end if;
  return new;
end $$;
create trigger guard_maintenance before insert or update on public.maintenance_requests for each row execute function public.guard_maintenance();

create or replace function public.notify_maintenance() returns trigger language plpgsql security definer set search_path = public as $$
declare p properties;
begin
  select * into p from properties where id = new.property_id;
  if tg_op = 'INSERT' then
    perform notify(p.owner_id, 'New maintenance request', new.category || ' - ' || p.title, '/owner/maintenance');
  elsif new.status <> old.status then
    perform notify(new.tenant_id, 'Maintenance ' || replace(new.status,'_',' '), new.category || ' - ' || p.title, '/tenant/maintenance');
  end if;
  return new;
end $$;
create trigger notify_maintenance after insert or update on public.maintenance_requests for each row execute function public.notify_maintenance();

create or replace function public.guard_payment() returns trigger language plpgsql security definer set search_path = public as $$
declare g rental_agreements;
begin
  select * into g from rental_agreements where id = new.agreement_id;
  new.tenant_id = g.tenant_id; new.owner_id = g.owner_id;
  return new;
end $$;
create trigger guard_payment before insert on public.payment_records for each row execute function public.guard_payment();

-- Delete a listing, or archive it when rental history must be kept.
create or replace function public.remove_property(p_id uuid) returns text language plpgsql security definer set search_path = public as $$
begin
  if not (owns_property(p_id) or is_admin()) then raise exception 'Not allowed'; end if;
  if exists (select 1 from rental_agreements where property_id = p_id and status = 'active') then
    raise exception 'End the active agreement first';
  end if;
  if is_admin() or exists (select 1 from rental_agreements where property_id = p_id) then
    update properties set is_archived = true, availability = 'unavailable',
      verification = case when is_admin() then 'rejected' else verification end where id = p_id;
    return 'archived';
  end if;
  delete from properties where id = p_id;
  return 'deleted';
end $$;

-- ---------- Row Level Security ----------
alter table public.profiles enable row level security;
alter table public.properties enable row level security;
alter table public.property_images enable row level security;
alter table public.favourites enable row level security;
alter table public.rental_applications enable row level security;
alter table public.visit_requests enable row level security;
alter table public.rental_agreements enable row level security;
alter table public.maintenance_requests enable row level security;
alter table public.payment_records enable row level security;
alter table public.notifications enable row level security;
alter table public.reports enable row level security;

create policy profiles_read on public.profiles for select using (id = auth.uid() or is_admin());
create policy profiles_update on public.profiles for update using (id = auth.uid() or is_admin()) with check (id = auth.uid() or is_admin());

create policy properties_read on public.properties for select using (
  (verification = 'verified' and not is_archived) or owner_id = auth.uid() or is_admin() or related_to_property(id));
create policy properties_insert on public.properties for insert with check (owner_id = auth.uid() and my_role() = 'owner');
create policy properties_update on public.properties for update using ((owner_id = auth.uid() and my_role() = 'owner') or is_admin())
  with check ((owner_id = auth.uid() and my_role() = 'owner') or is_admin());
-- Deletion goes through remove_property() only.

create policy images_read on public.property_images for select using (
  is_listed(property_id) or owns_property(property_id) or is_admin() or related_to_property(property_id));
create policy images_write on public.property_images for insert with check (owns_property(property_id));
create policy images_delete on public.property_images for delete using (owns_property(property_id) or is_admin());

create policy favourites_all on public.favourites for all using (tenant_id = auth.uid())
  with check (tenant_id = auth.uid() and my_role() = 'tenant' and is_listed(property_id));

create policy applications_read on public.rental_applications for select using (tenant_id = auth.uid() or owns_property(property_id) or is_admin());
create policy applications_insert on public.rental_applications for insert with check (tenant_id = auth.uid() and my_role() = 'tenant');
create policy applications_update on public.rental_applications for update using (owns_property(property_id)) with check (owns_property(property_id));
create policy applications_withdraw on public.rental_applications for delete using (tenant_id = auth.uid() and status = 'pending');

create policy visits_read on public.visit_requests for select using (tenant_id = auth.uid() or owns_property(property_id) or is_admin());
create policy visits_insert on public.visit_requests for insert with check (tenant_id = auth.uid() and my_role() = 'tenant');
create policy visits_update on public.visit_requests for update using ((tenant_id = auth.uid() and my_role() = 'tenant') or owns_property(property_id))
  with check ((tenant_id = auth.uid() and my_role() = 'tenant') or owns_property(property_id));

create policy agreements_read on public.rental_agreements for select using (tenant_id = auth.uid() or owner_id = auth.uid() or is_admin());
create policy agreements_insert on public.rental_agreements for insert with check (owns_property(property_id) and owner_id = auth.uid());
create policy agreements_update on public.rental_agreements for update using (owner_id = auth.uid() and my_role() = 'owner') with check (owner_id = auth.uid());

create policy maintenance_read on public.maintenance_requests for select using (tenant_id = auth.uid() or owns_property(property_id) or is_admin());
create policy maintenance_insert on public.maintenance_requests for insert with check (tenant_id = auth.uid() and my_role() = 'tenant');
create policy maintenance_update on public.maintenance_requests for update using (owns_property(property_id)) with check (owns_property(property_id));

create policy payments_read on public.payment_records for select using (tenant_id = auth.uid() or owner_id = auth.uid() or is_admin());
create policy payments_insert on public.payment_records for insert with check (owner_id = auth.uid() and my_role() = 'owner');

create policy notifications_read on public.notifications for select using (user_id = auth.uid());
create policy notifications_update on public.notifications for update using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy notifications_delete on public.notifications for delete using (user_id = auth.uid());

create policy reports_read on public.reports for select using (reporter_id = auth.uid() or is_admin());
create policy reports_insert on public.reports for insert with check (reporter_id = auth.uid() and my_role() is not null and status = 'open');
create policy reports_update on public.reports for update using (is_admin()) with check (is_admin());

-- ---------- Storage ----------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types) values
  ('property-images','property-images', true, 5242880, array['image/jpeg','image/png','image/webp']),
  ('maintenance-images','maintenance-images', false, 5242880, array['image/jpeg','image/png','image/webp'])
on conflict (id) do nothing;

create policy property_images_upload on storage.objects for insert to authenticated with check (
  bucket_id = 'property-images' and (storage.foldername(name))[1] = auth.uid()::text and public.my_role() = 'owner');
create policy property_images_remove on storage.objects for delete to authenticated using (
  bucket_id = 'property-images' and ((storage.foldername(name))[1] = auth.uid()::text or public.is_admin()));
create policy maintenance_upload on storage.objects for insert to authenticated with check (
  bucket_id = 'maintenance-images' and (storage.foldername(name))[1] = auth.uid()::text and public.my_role() = 'tenant');
create policy maintenance_view on storage.objects for select to authenticated using (
  bucket_id = 'maintenance-images' and ((storage.foldername(name))[1] = auth.uid()::text or public.is_admin()
    or exists (select 1 from public.maintenance_requests m where m.image_path = name and public.owns_property(m.property_id))));
