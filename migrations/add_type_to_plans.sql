-- Create plan_type enum
create type public.plan_type as enum ('daily', 'weekly', 'monthly', 'yearly', 'custom');

-- Add type column to subscription_plans
alter table public.subscription_plans 
add column type public.plan_type not null default 'monthly';

-- Update existing plans based on name (optional best effort)
update public.subscription_plans set type = 'daily' where lower(name) like '%daily%';
update public.subscription_plans set type = 'weekly' where lower(name) like '%weekly%';
update public.subscription_plans set type = 'yearly' where lower(name) like '%yearly%';
