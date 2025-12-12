-- Add role column to staff table
alter table public.staff 
add column role text not null default 'staff';
