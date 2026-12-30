-- RentSphere schema. Run first in the Supabase SQL editor, then rls-policies.sql.

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null check (char_length(full_name) between 2 and 80),
  email text not null unique,
  phone text not null default '' check (phone = '' or phone ~ '^(\+?88)?01[3-9][0-9]{8}$'),
  role text not null default 'tenant' check (role in ('tenant','owner','admin')),
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.properties (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references public.profiles(id) on delete cascade,
  title text not null check (char_length(title) between 5 and 120),
  property_type text not null check (property_type in ('Apartment','House','Studio','Sublet','Room')),
  description text not null check (char_length(description) >= 20),
  monthly_rent numeric(12,2) not null check (monthly_rent > 0),
  security_deposit numeric(12,2) not null default 0 check (security_deposit >= 0),
  address text not null,
  city text not null,
  area text not null,
  bedrooms int not null check (bedrooms between 0 and 20),
  bathrooms int not null check (bathrooms between 0 and 20),
  size_sqft int not null check (size_sqft > 0),
  furnishing text not null check (furnishing in ('Unfurnished','Semi-furnished','Furnished')),
  facilities text[] not null default '{}',
  available_from date not null default current_date,
  availability text not null default 'available' check (availability in ('available','rented','unavailable')),
  verification text not null default 'pending' check (verification in ('pending','verified','rejected')),
  is_archived boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.property_images (
  id uuid primary key default gen_random_uuid(),
  property_id uuid not null references public.properties(id) on delete cascade,
  url text not null,
  storage_path text,
  position int not null default 0,
  created_at timestamptz not null default now()
);

create table public.favourites (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references public.profiles(id) on delete cascade,
  property_id uuid not null references public.properties(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (tenant_id, property_id)
);

create table public.rental_applications (
  id uuid primary key default gen_random_uuid(),
  property_id uuid not null references public.properties(id) on delete cascade,
  tenant_id uuid not null references public.profiles(id) on delete cascade,
  full_name text not null,
  phone text not null,
  occupation text not null,
  occupants int not null check (occupants between 1 and 20),
  move_in_date date not null,
  message text not null default '' check (char_length(message) <= 1000),
  status text not null default 'pending' check (status in ('pending','under_review','approved','rejected')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
-- One active application per tenant per property.
create unique index one_active_application on public.rental_applications (tenant_id, property_id)
  where status in ('pending','under_review','approved');

create table public.visit_requests (
  id uuid primary key default gen_random_uuid(),
  property_id uuid not null references public.properties(id) on delete cascade,
  tenant_id uuid not null references public.profiles(id) on delete cascade,
  preferred_date date not null,
  preferred_time time not null,
  message text not null default '' check (char_length(message) <= 500),
  status text not null default 'pending' check (status in ('pending','accepted','rejected','rescheduled','cancelled')),
  proposed_date date,
  proposed_time time,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (status <> 'rescheduled' or (proposed_date is not null and proposed_time is not null))
);

create table public.rental_agreements (
  id uuid primary key default gen_random_uuid(),
  application_id uuid not null unique references public.rental_applications(id) on delete restrict,
  property_id uuid not null references public.properties(id) on delete restrict,
  tenant_id uuid not null references public.profiles(id) on delete restrict,
  owner_id uuid not null references public.profiles(id) on delete restrict,
  tenant_name text not null,
  owner_name text not null,
  property_address text not null,
  monthly_rent numeric(12,2) not null check (monthly_rent > 0),
  security_deposit numeric(12,2) not null check (security_deposit >= 0),
  start_date date not null,
  end_date date not null,
  terms text not null,
  status text not null default 'active' check (status in ('active','ended')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (end_date > start_date)
);
create unique index one_active_agreement on public.rental_agreements (property_id) where status = 'active';

create table public.maintenance_requests (
  id uuid primary key default gen_random_uuid(),
  property_id uuid not null references public.properties(id) on delete cascade,
  tenant_id uuid not null references public.profiles(id) on delete cascade,
  category text not null check (category in ('Plumbing','Electrical','Water supply','Structural damage','Other')),
  description text not null check (char_length(description) >= 10),
  priority text not null default 'medium' check (priority in ('low','medium','high')),
  image_path text,
  status text not null default 'submitted' check (status in ('submitted','in_progress','resolved','rejected')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.payment_records (
  id uuid primary key default gen_random_uuid(),
  agreement_id uuid not null references public.rental_agreements(id) on delete cascade,
  tenant_id uuid not null references public.profiles(id),
  owner_id uuid not null references public.profiles(id),
  period_month date not null check (extract(day from period_month) = 1),
  amount numeric(12,2) not null check (amount > 0),
  paid_on date not null,
  method text not null check (method in ('Cash','bKash','Nagad','Bank transfer')),
  note text not null default '',
  created_at timestamptz not null default now(),
  unique (agreement_id, period_month)
);

create table public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  title text not null,
  body text not null default '',
  link text not null default '',
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);

create table public.reports (
  id uuid primary key default gen_random_uuid(),
  property_id uuid not null references public.properties(id) on delete cascade,
  reporter_id uuid not null references public.profiles(id) on delete cascade,
  reason text not null,
  details text not null default '' check (char_length(details) <= 1000),
  status text not null default 'open' check (status in ('open','resolved','dismissed')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index idx_properties_search on public.properties (city, area, monthly_rent);
create index idx_properties_owner on public.properties (owner_id);
create index idx_properties_public on public.properties (verification, availability) where not is_archived;
create index idx_images_property on public.property_images (property_id);
create index idx_applications_property on public.rental_applications (property_id);
create index idx_applications_tenant on public.rental_applications (tenant_id);
create index idx_visits_property on public.visit_requests (property_id);
create index idx_visits_tenant on public.visit_requests (tenant_id);
create index idx_agreements_tenant on public.rental_agreements (tenant_id);
create index idx_agreements_owner on public.rental_agreements (owner_id);
create index idx_maintenance_property on public.maintenance_requests (property_id);
create index idx_maintenance_tenant on public.maintenance_requests (tenant_id);
create index idx_notifications_user on public.notifications (user_id, is_read);
