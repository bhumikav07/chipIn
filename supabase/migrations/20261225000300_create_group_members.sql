
-- =========================================================
-- ChipIn: Group Memberships
-- Creates membership, ownership and access-control logic.
-- =========================================================

-- 1. Create group_members table
create table public.group_members (
    id uuid primary key default gen_random_uuid(),
    group_id uuid not null
        references public.groups(id) on delete cascade,
    user_id uuid not null
        references auth.users(id) on delete restrict,
    role text not null default 'member',
    joined_at timestamptz not null default now(),

    constraint group_members_role_check
        check (role in ('owner', 'member')),

    constraint group_members_unique
        unique (group_id, user_id)
);

-- 2. Create indexes
create unique index group_members_one_owner
    on public.group_members(group_id)
    where role = 'owner';

create index group_members_user_id_idx
    on public.group_members(user_id);

-- 3. Enable RLS
alter table public.group_members enable row level security;

-- 4. Membership check function
create or replace function public.is_group_member(
    target_group_id uuid
)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
    select exists (
        select 1
        from public.group_members gm
        where gm.group_id = target_group_id
          and gm.user_id = (select auth.uid())
    );
$$;

revoke all on function public.is_group_member(uuid)
from public;

grant execute on function public.is_group_member(uuid)
to authenticated;

-- 5. Group owner check function
create or replace function public.is_group_owner(
    target_group_id uuid
)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
    select exists (
        select 1
        from public.group_members gm
        where gm.group_id = target_group_id
          and gm.user_id = (select auth.uid())
          and gm.role = 'owner'
    );
$$;

revoke all on function public.is_group_owner(uuid)
from public;

grant execute on function public.is_group_owner(uuid)
to authenticated;

-- 6. Automatically add creator as group owner
create or replace function public.add_group_owner()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
    insert into public.group_members (
        group_id,
        user_id,
        role
    )
    values (
        new.id,
        new.created_by,
        'owner'
    );

    return new;
end;
$$;

revoke all on function public.add_group_owner()
from public, anon, authenticated;

create trigger on_group_created
after insert on public.groups
for each row
execute function public.add_group_owner();

-- 7. Group membership visibility policy
create policy "Members can view group membership"
on public.group_members
for select
to authenticated
using (public.is_group_member(group_id));

grant select on public.group_members to authenticated;

-- 8. Group visibility policy
create policy "Members can view their groups"
on public.groups
for select
to authenticated
using (public.is_group_member(id));

-- 9. Group update policy
create policy "Owners can update groups"
on public.groups
for update
to authenticated
using (public.is_group_owner(id))
with check (public.is_group_owner(id));

-- Prevent authenticated users from changing the original creator.
revoke update on public.groups from authenticated;

grant update (name, description, updated_at)
on public.groups
to authenticated;

-- 10. Group deletion policy
create policy "Owners can delete groups"
on public.groups
for delete
to authenticated
using (public.is_group_owner(id));

-- 11. Shared group profile visibility
create or replace function public.shares_group_with(
    target_user_id uuid
)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
    select exists (
        select 1
        from public.group_members current_user_membership
        join public.group_members target_membership
            on current_user_membership.group_id = target_membership.group_id
        where current_user_membership.user_id = (select auth.uid())
          and target_membership.user_id = target_user_id
    );
$$;

revoke all on function public.shares_group_with(uuid)
from public;

grant execute on function public.shares_group_with(uuid)
to authenticated;

drop policy if exists "Users can view their own profile"
on public.profiles;

create policy "Users can view profiles of shared group members"
on public.profiles
for select
to authenticated
using (
    id = (select auth.uid())
    or public.shares_group_with(id)
);
