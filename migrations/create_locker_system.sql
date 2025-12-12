-- =====================================================
-- Locker Management System
-- =====================================================
-- This migration creates tables for managing gym lockers

-- =====================================================
-- 1. Lockers Table
-- =====================================================

create type locker_status as enum ('available', 'occupied', 'maintenance', 'out_of_service');

create table if not exists public.lockers (
  id uuid primary key default gen_random_uuid(),
  outlet_id uuid not null references public.outlets(id) on delete cascade,
  locker_number text not null,
  status locker_status default 'available',
  location text, -- e.g., 'Floor 1', 'Men Section', etc.
  notes text,
  created_at timestamptz default now(),
  updated_at timestamptz default now(),
  
  -- Ensure unique locker number per outlet
  unique(outlet_id, locker_number)
);

-- Indexes
create index if not exists idx_lockers_outlet on public.lockers(outlet_id);
create index if not exists idx_lockers_status on public.lockers(status);

-- =====================================================
-- 2. Add Locker Column to Attendance Table
-- =====================================================

alter table public.attendance 
add column if not exists locker_id uuid references public.lockers(id) on delete set null;

create index if not exists idx_attendance_locker on public.attendance(locker_id);

-- =====================================================
-- 3. Functions & Triggers
-- =====================================================

-- Function to update updated_at timestamp
create or replace function update_lockers_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

-- Trigger for updated_at
drop trigger if exists update_lockers_updated_at on public.lockers;
create trigger update_lockers_updated_at
  before update on public.lockers
  for each row execute function update_lockers_updated_at();

-- Function to get available lockers for an outlet
create or replace function get_available_lockers(p_outlet_id uuid)
returns table (
  id uuid,
  locker_number text,
  location text,
  status locker_status
) as $$
begin
  return query
  select 
    l.id,
    l.locker_number,
    l.location,
    l.status
  from public.lockers l
  where l.outlet_id = p_outlet_id
    and l.status = 'available'
  order by l.locker_number;
end;
$$ language plpgsql;

-- =====================================================
-- 4. Row Level Security (RLS) Policies
-- =====================================================

-- Enable RLS
alter table public.lockers enable row level security;

-- Drop existing policies if they exist
drop policy if exists "Users can view lockers for their outlets" on public.lockers;
drop policy if exists "Users can insert lockers for their outlets" on public.lockers;
drop policy if exists "Users can update lockers for their outlets" on public.lockers;
drop policy if exists "Users can delete lockers for their outlets" on public.lockers;

-- Lockers policies
create policy "Users can view lockers for their outlets"
  on public.lockers for select
  to authenticated
  using (
    outlet_id in (
      select id from public.outlets
      where owner_id = auth.uid()
    )
  );

create policy "Users can insert lockers for their outlets"
  on public.lockers for insert
  to authenticated
  with check (
    outlet_id in (
      select id from public.outlets
      where owner_id = auth.uid()
    )
  );

create policy "Users can update lockers for their outlets"
  on public.lockers for update
  to authenticated
  using (
    outlet_id in (
      select id from public.outlets
      where owner_id = auth.uid()
    )
  );

create policy "Users can delete lockers for their outlets"
  on public.lockers for delete
  to authenticated
  using (
    outlet_id in (
      select id from public.outlets
      where owner_id = auth.uid()
    )
  );

-- =====================================================
-- Comments
-- =====================================================

comment on table public.lockers is 'Gym lockers for member use';
comment on column public.lockers.locker_number is 'Unique locker identifier (e.g., A1, B2, etc.)';
comment on column public.lockers.status is 'Current status of the locker';
comment on column public.attendance.locker_id is 'Locker assigned to member during check-in';
