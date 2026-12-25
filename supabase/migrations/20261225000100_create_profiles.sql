
-- =========================================================
-- ChipIn: Profiles
-- Creates user profiles, RLS policies and profile trigger.
-- =========================================================

-- 1. Create profiles table
create table public.profiles (
    id uuid primary key references auth.users(id) on delete cascade,
    display_name text not null,
    avatar_url text,
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now()
);

-- 2. Enable Row Level Security
alter table public.profiles enable row level security;

-- 3. Profile policies
create policy "Users can update their own profile"
on public.profiles
for update
to authenticated
using (id = (select auth.uid()))
with check (id = (select auth.uid()));

-- 4. User profile creation function
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
    insert into public.profiles (id, display_name)
    values (
        new.id,
        coalesce(
            nullif(trim(new.raw_user_meta_data ->> 'display_name'), ''),
            split_part(new.email, '@', 1),
            'User'
        )
    );

    return new;
end;
$$;

-- Restrict direct execution of the trigger function.
revoke all on function public.handle_new_user()
from public, anon, authenticated;

-- 5. Create profile trigger
create trigger on_auth_user_created
after insert on auth.users
for each row
execute function public.handle_new_user();

-- 6. Backfill profiles for existing users
insert into public.profiles (id, display_name)
select
    id,
    coalesce(
        nullif(trim(raw_user_meta_data ->> 'display_name'), ''),
        split_part(email, '@', 1),
        'User'
    )
from auth.users
on conflict (id) do nothing;

-- 7. Grant profile table permissions
grant select, update on public.profiles to authenticated;
