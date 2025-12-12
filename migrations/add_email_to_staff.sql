-- Add email column to staff table
-- This allows staff to have login credentials
alter table public.staff 
add column if not exists email text unique;

-- Add index for faster email lookups
create index if not exists idx_staff_email on public.staff(email);

-- Add comment
comment on column public.staff.email is 'Staff member email address for login';
