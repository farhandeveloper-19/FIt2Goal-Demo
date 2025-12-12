-- Add INSERT policy for outlet_subscriptions
-- This allows users to create subscriptions for their own outlets

-- Drop existing policy if it exists
drop policy if exists "Users can insert subscriptions for their outlets" on public.outlet_subscriptions;

-- Create INSERT policy
create policy "Users can insert subscriptions for their outlets"
  on public.outlet_subscriptions for insert
  to authenticated
  with check (
    outlet_id in (
      select id from public.outlets
      where owner_id = auth.uid()
    )
  );

-- Add INSERT policy for payment_transactions
drop policy if exists "Users can insert payments for their outlets" on public.payment_transactions;

create policy "Users can insert payments for their outlets"
  on public.payment_transactions for insert
  to authenticated
  with check (
    outlet_id in (
      select id from public.outlets
      where owner_id = auth.uid()
    )
  );

-- Add UPDATE policy for outlet_subscriptions (for status updates)
drop policy if exists "Users can update their outlet subscriptions" on public.outlet_subscriptions;

create policy "Users can update their outlet subscriptions"
  on public.outlet_subscriptions for update
  to authenticated
  using (
    outlet_id in (
      select id from public.outlets
      where owner_id = auth.uid()
    )
  );

-- Add UPDATE policy for payment_transactions (for status updates)
drop policy if exists "Users can update their payment transactions" on public.payment_transactions;

create policy "Users can update their payment transactions"
  on public.payment_transactions for update
  to authenticated
  using (
    outlet_id in (
      select id from public.outlets
      where owner_id = auth.uid()
    )
  );
