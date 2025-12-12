-- =====================================================
-- SaaS Subscription System Database Schema
-- =====================================================
-- This migration creates tables for managing outlet subscriptions,
-- subscription tiers, and payment transactions for Xendit/Midtrans

-- =====================================================
-- 1. Subscription Tiers Table
-- =====================================================
-- Defines the available subscription plans (Starter, Ekonomis, Ideal, Bisnis)

-- Create types only if they don't exist
DO $$ BEGIN
  CREATE TYPE subscription_tier_type AS ENUM ('starter', 'ekonomis', 'ideal', 'bisnis');
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
  CREATE TYPE billing_period AS ENUM ('monthly', 'quarterly', 'yearly');
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
  CREATE TYPE subscription_status AS ENUM (
    'trial',        -- Free trial period
    'active',       -- Paid and active
    'past_due',     -- Payment failed, grace period
    'cancelled',    -- Cancelled by user
    'expired'       -- Subscription ended
  );
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
  CREATE TYPE payment_status AS ENUM (
    'pending',
    'processing',
    'succeeded',
    'failed',
    'refunded',
    'cancelled'
  );
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
  CREATE TYPE payment_method AS ENUM (
    'credit_card',
    'bank_transfer',
    'e_wallet',
    'qris',
    'virtual_account',
    'other'
  );
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

create table if not exists public.subscription_tiers (
  id uuid primary key default gen_random_uuid(),
  name text not null unique, -- e.g., 'Starter', 'Ekonomis', 'Ideal', 'Bisnis'
  tier_type subscription_tier_type not null unique,
  description text,
  
  -- Pricing
  monthly_price decimal(10, 2) not null,
  quarterly_price decimal(10, 2),
  yearly_price decimal(10, 2),
  
  -- Features & Limits
  max_members integer, -- null = unlimited
  max_staff integer,
  max_trainers integer,
  
  -- Feature flags
  features jsonb default '[]'::jsonb, -- Array of feature names
  
  -- Metadata
  is_active boolean default true,
  sort_order integer default 0,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- Index for faster queries
create index if not exists idx_subscription_tiers_tier_type on public.subscription_tiers(tier_type);
create index if not exists idx_subscription_tiers_active on public.subscription_tiers(is_active);

-- =====================================================
-- 2. Outlet Subscriptions Table
-- =====================================================
-- Tracks each outlet's subscription status and period

create table if not exists public.outlet_subscriptions (
  id uuid primary key default gen_random_uuid(),
  outlet_id uuid not null references public.outlets(id) on delete cascade,
  tier_id uuid not null references public.subscription_tiers(id),
  
  -- Subscription period
  status subscription_status default 'trial',
  billing_period billing_period default 'monthly',
  
  -- Dates
  trial_ends_at timestamptz,
  current_period_start timestamptz not null,
  current_period_end timestamptz not null,
  cancelled_at timestamptz,
  
  -- Auto-renewal
  auto_renew boolean default true,
  
  -- Payment gateway info
  payment_gateway text, -- 'xendit' or 'midtrans'
  external_subscription_id text, -- ID from payment gateway
  
  -- Metadata
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- Indexes
create index if not exists idx_outlet_subscriptions_outlet on public.outlet_subscriptions(outlet_id);
create index if not exists idx_outlet_subscriptions_status on public.outlet_subscriptions(status);
create index if not exists idx_outlet_subscriptions_period_end on public.outlet_subscriptions(current_period_end);

-- Partial unique index to ensure one active subscription per outlet
create unique index if not exists idx_outlet_subscriptions_one_active 
  on public.outlet_subscriptions(outlet_id) 
  where status = 'active';

-- =====================================================
-- 3. Payment Transactions Table
-- =====================================================
-- Records all payment attempts and transactions

create table if not exists public.payment_transactions (
  id uuid primary key default gen_random_uuid(),
  subscription_id uuid not null references public.outlet_subscriptions(id) on delete cascade,
  outlet_id uuid not null references public.outlets(id) on delete cascade,
  
  -- Payment details
  amount decimal(10, 2) not null,
  currency text default 'IDR',
  payment_method payment_method,
  status payment_status default 'pending',
  
  -- Payment gateway
  payment_gateway text not null, -- 'xendit' or 'midtrans'
  external_transaction_id text, -- Transaction ID from gateway
  external_payment_url text, -- Payment URL for customer
  
  -- Gateway response
  gateway_response jsonb, -- Full response from payment gateway
  
  -- Dates
  paid_at timestamptz,
  failed_at timestamptz,
  refunded_at timestamptz,
  
  -- Metadata
  description text,
  metadata jsonb default '{}'::jsonb,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- Indexes
create index if not exists idx_payment_transactions_subscription on public.payment_transactions(subscription_id);
create index if not exists idx_payment_transactions_outlet on public.payment_transactions(outlet_id);
create index if not exists idx_payment_transactions_status on public.payment_transactions(status);
create index if not exists idx_payment_transactions_external_id on public.payment_transactions(external_transaction_id);

-- =====================================================
-- 4. Add Subscription Columns to Outlets Table
-- =====================================================

alter table public.outlets 
add column if not exists subscription_status subscription_status default 'trial',
add column if not exists subscription_expires_at timestamptz,
add column if not exists trial_ends_at timestamptz default (now() + interval '14 days');

-- Index for subscription checks
create index if not exists idx_outlets_subscription_status on public.outlets(subscription_status);
create index if not exists idx_outlets_subscription_expires on public.outlets(subscription_expires_at);

-- =====================================================
-- 5. Insert Default Subscription Tiers
-- =====================================================

insert into public.subscription_tiers (name, tier_type, description, monthly_price, quarterly_price, yearly_price, max_members, max_staff, max_trainers, features, sort_order)
values
  (
    'Starter',
    'starter',
    'Perfect for small gyms just getting started',
    99000,
    267000,  -- 10% discount
    950000,  -- 20% discount
    50,
    3,
    2,
    '["basic_member_management", "attendance_tracking", "basic_reports"]'::jsonb,
    1
  ),
  (
    'Ekonomis',
    'ekonomis',
    'Great for growing fitness centers',
    199000,
    537000,  -- 10% discount
    1900000, -- 20% discount
    150,
    8,
    5,
    '["member_management", "attendance_tracking", "staff_management", "subscription_plans", "basic_pos", "reports"]'::jsonb,
    2
  ),
  (
    'Ideal',
    'ideal',
    'Ideal for established gyms',
    399000,
    1077000, -- 10% discount
    3800000, -- 20% discount
    500,
    20,
    15,
    '["full_member_management", "attendance_tracking", "staff_management", "subscription_plans", "full_pos", "inventory", "advanced_reports", "multi_outlet"]'::jsonb,
    3
  ),
  (
    'Bisnis',
    'bisnis',
    'For large fitness chains and enterprises',
    799000,
    2157000, -- 10% discount
    7600000, -- 20% discount
    null, -- unlimited
    null, -- unlimited
    null, -- unlimited
    '["everything", "api_access", "custom_integrations", "priority_support", "white_label"]'::jsonb,
    4
  )
on conflict (tier_type) do nothing;

-- =====================================================
-- 6. Functions & Triggers
-- =====================================================

-- Function to update updated_at timestamp
create or replace function update_updated_at_column()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

-- Triggers for updated_at
drop trigger if exists update_subscription_tiers_updated_at on public.subscription_tiers;
create trigger update_subscription_tiers_updated_at
  before update on public.subscription_tiers
  for each row execute function update_updated_at_column();

drop trigger if exists update_outlet_subscriptions_updated_at on public.outlet_subscriptions;
create trigger update_outlet_subscriptions_updated_at
  before update on public.outlet_subscriptions
  for each row execute function update_updated_at_column();

drop trigger if exists update_payment_transactions_updated_at on public.payment_transactions;
create trigger update_payment_transactions_updated_at
  before update on public.payment_transactions
  for each row execute function update_updated_at_column();

-- Function to check subscription status
create or replace function check_subscription_status(p_outlet_id uuid)
returns table (
  is_active boolean,
  status subscription_status,
  expires_at timestamptz,
  tier_name text
) as $$
begin
  return query
  select 
    (os.status = 'active' and os.current_period_end > now()) as is_active,
    os.status,
    os.current_period_end as expires_at,
    st.name as tier_name
  from public.outlet_subscriptions os
  join public.subscription_tiers st on st.id = os.tier_id
  where os.outlet_id = p_outlet_id
    and os.status in ('active', 'trial')
  order by os.created_at desc
  limit 1;
end;
$$ language plpgsql;

-- =====================================================
-- 7. Row Level Security (RLS) Policies
-- =====================================================

-- Enable RLS
alter table public.subscription_tiers enable row level security;
alter table public.outlet_subscriptions enable row level security;
alter table public.payment_transactions enable row level security;

-- Drop existing policies if they exist
drop policy if exists "Subscription tiers are viewable by authenticated users" on public.subscription_tiers;
drop policy if exists "Users can view their outlet's subscription" on public.outlet_subscriptions;
drop policy if exists "Users can view their payment transactions" on public.payment_transactions;

-- Subscription tiers are public (read-only for all authenticated users)
create policy "Subscription tiers are viewable by authenticated users"
  on public.subscription_tiers for select
  to authenticated
  using (is_active = true);

-- Outlet subscriptions - users can only see their own outlet's subscription
create policy "Users can view their outlet's subscription"
  on public.outlet_subscriptions for select
  to authenticated
  using (
    outlet_id in (
      select id from public.outlets
      where owner_id = auth.uid()
    )
  );

-- Payment transactions - users can only see their own transactions
create policy "Users can view their payment transactions"
  on public.payment_transactions for select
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

comment on table public.subscription_tiers is 'Available subscription plans for outlets';
comment on table public.outlet_subscriptions is 'Tracks subscription status for each outlet';
comment on table public.payment_transactions is 'Records all payment transactions';
comment on column public.outlets.subscription_status is 'Current subscription status of the outlet';
comment on column public.outlets.subscription_expires_at is 'When the current subscription period ends';
comment on column public.outlets.trial_ends_at is 'When the free trial period ends';
