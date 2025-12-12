-- Add permissions column to staff table
alter table public.staff 
add column permissions jsonb not null default '[]'::jsonb;
