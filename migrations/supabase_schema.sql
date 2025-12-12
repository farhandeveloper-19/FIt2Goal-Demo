-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- Create Enum Types
create type user_role as enum ('owner', 'admin', 'staff');
create type member_status as enum ('active', 'inactive', 'expired');
create type transaction_type as enum ('income', 'expense');

-- Users Table (Public Profiles, linked to auth.users)
create table public.profiles (
  id uuid references auth.users on delete cascade not null primary key,
  email text not null,
  role user_role not null default 'staff',
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Outlets Table
create table public.outlets (
  id uuid default uuid_generate_v4() primary key,
  owner_id uuid references public.profiles(id) on delete cascade not null,
  name text not null,
  address text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Members Table
create table public.members (
  id uuid default uuid_generate_v4() primary key,
  outlet_id uuid references public.outlets(id) on delete cascade not null,
  name text not null,
  email text,
  phone text,
  status member_status default 'active',
  join_date date default current_date,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Staff Table
create table public.staff (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references public.profiles(id) on delete set null, -- Optional link if staff has login
  outlet_id uuid references public.outlets(id) on delete cascade not null,
  name text not null,
  position text,
  salary numeric(10, 2),
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Subscriptions Table
create table public.subscriptions (
  id uuid default uuid_generate_v4() primary key,
  member_id uuid references public.members(id) on delete cascade not null,
  plan_name text not null,
  price numeric(10, 2) not null,
  start_date date not null,
  end_date date not null,
  status text default 'active', -- active, expired, cancelled
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Member Attendance Table
create table public.attendance (
  id uuid default uuid_generate_v4() primary key,
  member_id uuid references public.members(id) on delete cascade not null,
  outlet_id uuid references public.outlets(id) on delete cascade not null,
  check_in timestamp with time zone default timezone('utc'::text, now()) not null,
  check_out timestamp with time zone,
  date date default current_date
);

-- Staff Attendance Table
create table public.staff_attendance (
  id uuid default uuid_generate_v4() primary key,
  staff_id uuid references public.staff(id) on delete cascade not null,
  check_in timestamp with time zone default timezone('utc'::text, now()) not null,
  check_out timestamp with time zone,
  date date default current_date
);

-- Products Table (Sales)
create table public.products (
  id uuid default uuid_generate_v4() primary key,
  outlet_id uuid references public.outlets(id) on delete cascade not null,
  name text not null,
  category text,
  price numeric(10, 2) not null,
  stock integer default 0,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Transactions Table (Finance)
create table public.transactions (
  id uuid default uuid_generate_v4() primary key,
  outlet_id uuid references public.outlets(id) on delete cascade not null,
  type transaction_type not null,
  category text,
  amount numeric(10, 2) not null,
  description text,
  date date default current_date,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Enable Row Level Security (RLS)
alter table public.profiles enable row level security;
alter table public.outlets enable row level security;
alter table public.members enable row level security;
alter table public.staff enable row level security;
alter table public.subscriptions enable row level security;
alter table public.attendance enable row level security;
alter table public.staff_attendance enable row level security;
alter table public.products enable row level security;
alter table public.transactions enable row level security;

-- Policies (Basic examples, need refinement based on auth context)
-- Allow users to read their own profile
create policy "Users can view own profile" on public.profiles for select using (auth.uid() = id);

-- Allow owners to view their outlets
create policy "Owners can view own outlets" on public.outlets for select using (owner_id = auth.uid());

-- Function to handle new user signup
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, email, role)
  values (new.id, new.email, 'owner'); -- Default to owner for now, or handle via metadata
  return new;
end;
$$ language plpgsql security definer;

-- Trigger for new user
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();
