-- Enable RLS on subscriptions if not already
alter table public.subscriptions enable row level security;

-- Drop existing policies to avoid conflicts
drop policy if exists "Enable all access for authenticated users" on public.subscriptions;
drop policy if exists "Enable read access for authenticated users" on public.subscriptions;

-- Create permissive policy for subscriptions (MVP style)
create policy "Enable all access for authenticated users" on public.subscriptions for all using (auth.role() = 'authenticated');

-- Ensure members are visible too (needed for the join)
drop policy if exists "Enable all access for authenticated users" on public.members;
create policy "Enable all access for authenticated users" on public.members for all using (auth.role() = 'authenticated');

-- Ensure subscription plans are visible
drop policy if exists "Enable read access for authenticated users" on public.subscription_plans;
create policy "Enable read access for authenticated users" on public.subscription_plans for select using (auth.role() = 'authenticated');
