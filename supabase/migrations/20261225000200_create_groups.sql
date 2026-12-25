-- =========================================================
-- ChipIn: Groups
-- Creates groups, RLS policies and group management access.
-- =========================================================

-- 1. Create groups table
create table public.groups (
    id uuid primary key default gen_random_uuid(),
    name text not null,
    description text,
    created_by uuid not null references auth.users(id) on delete restrict,
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now(),

    constraint groups_name_length
        check (char_length(trim(name)) between 2 and 80),

    constraint groups_description_length
        check (
            description is null
            or char_length(description) <= 500
        )
);

-- 2. Enable Row Level Security
alter table public.groups enable row level security;

-- 3. Index creator lookup
create index groups_created_by_idx
on public.groups(created_by);

-- 4. Allow authenticated users to create groups
create policy "Authenticated users can create groups"
on public.groups
for insert
to authenticated
with check (created_by = (select auth.uid()));

-- 5. Grant table permissions
grant select, insert, update, delete
on public.groups
to authenticated;