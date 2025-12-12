-- Create Subscription Plans Table
create table public.subscription_plans (
  id uuid default uuid_generate_v4() primary key,
  outlet_id uuid references public.outlets(id) on delete cascade not null,
  name text not null,
  description text,
  price numeric(10, 2) not null,
  duration_days integer not null, -- e.g., 30 for monthly
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Enable RLS
alter table public.subscription_plans enable row level security;

-- Policies for Subscription Plans
create policy "Enable read access for authenticated users" on public.subscription_plans for select using (auth.role() = 'authenticated');

create policy "Owners can insert plans" on public.subscription_plans for insert with check (
  exists (select 1 from public.outlets where id = outlet_id and owner_id = auth.uid())
);

create policy "Owners can update plans" on public.subscription_plans for update using (
  exists (select 1 from public.outlets where id = outlet_id and owner_id = auth.uid())
);

create policy "Owners can delete plans" on public.subscription_plans for delete using (
  exists (select 1 from public.outlets where id = outlet_id and owner_id = auth.uid())
);

-- Update Members Table Default Status
alter table public.members alter column status set default 'inactive'::member_status;

-- Update Subscriptions Table to link to Plan
alter table public.subscriptions add column plan_id uuid references public.subscription_plans(id);
