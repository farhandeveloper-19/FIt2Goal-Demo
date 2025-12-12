# Staff Login Setup Guide

## Overview
Staff members can log in to the system using the same login page as owners (`/login`). When a staff member is created, they are automatically registered in Supabase Auth with a default password.

## How It Works

### 1. Staff Creation Process
When you add a new staff member through the Staff page:
- A Supabase Auth user is created with their email
- Default password is set to: `123456`
- A staff record is created in the `staff` table
- The staff record is linked to the Auth user via `user_id`

### 2. Staff Login Process
Staff members can log in at `/login`:
- Enter their email (the one provided when they were added)
- Enter password: `123456`
- After successful login, they're redirected to `/dashboard`
- The sidebar automatically shows only pages they have permission to access

### 3. Permission System
- Staff permissions are stored in the `staff.permissions` column (JSONB array)
- The dashboard layout checks permissions and filters the sidebar
- Pages without permission are hidden from the navigation

## Required Database Migrations

Run these SQL scripts in your Supabase SQL Editor in order:

### 1. Add Email Column
```sql
-- File: add_email_to_staff.sql
alter table public.staff 
add column if not exists email text unique;

create index if not exists idx_staff_email on public.staff(email);
```

### 2. Add Role Column
```sql
-- File: add_role_to_staff.sql
alter table public.staff 
add column if not exists role text not null default 'staff';
```

### 3. Add Permissions Column
```sql
-- File: add_permissions_to_staff.sql
alter table public.staff 
add column if not exists permissions jsonb not null default '[]'::jsonb;
```

## Environment Variables Required

Make sure you have these in your `.env.local`:
```
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
```

**Important:** The `SUPABASE_SERVICE_ROLE_KEY` is required to create Auth users programmatically.

## Testing Staff Login

1. **Create a test staff member:**
   - Go to `/staff`
   - Click "Add Staff"
   - Fill in: Name, Email, Position, Salary, Role
   - Click "Save changes"

2. **Log out** (if currently logged in as owner)

3. **Log in as staff:**
   - Go to `/login`
   - Email: (the email you entered)
   - Password: `123456`
   - Click "Sign in"

4. **Verify permissions:**
   - Check that sidebar only shows permitted pages
   - Try accessing a page without permission (should be hidden)

## Managing Staff Permissions

1. Go to `/staff`
2. Click "View Details" on a staff member
3. In the "Access Permissions" section, check/uncheck pages
4. Click "Save Permissions"
5. Staff member's sidebar will update on next login

## Default Password

All new staff members get the default password: `123456`

**Security Note:** Staff should be instructed to change their password after first login. You can implement a password change feature using Supabase Auth's `updateUser` method.

## Troubleshooting

### Staff can't log in
- Verify email column exists in staff table
- Check that SUPABASE_SERVICE_ROLE_KEY is set
- Verify staff was created successfully (check Supabase Auth users)

### Permissions not working
- Verify permissions column exists and has JSONB type
- Check that permissions are saved correctly in database
- Clear browser cache and re-login

### Email already exists error
- Each staff email must be unique
- Check if email is already used by another staff or owner
