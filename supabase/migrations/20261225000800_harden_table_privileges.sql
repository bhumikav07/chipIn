
-- =========================================================
-- ChipIn: Harden Table Privileges
-- Restricts direct table access to the minimum required.
-- =========================================================

-- 1. Remove all existing table-level privileges.
revoke all privileges on table
    public.profiles,
    public.groups,
    public.group_members,
    public.group_invitations
from anon, authenticated;

-- 2. Profiles: users can view profiles and update
-- only permitted profile fields.
grant select on public.profiles
to authenticated;

grant update (
    display_name,
    avatar_url,
    updated_at
)
on public.profiles
to authenticated;

-- 3. Groups: authenticated users can view, create
-- and delete groups, subject to RLS policies.
grant select, insert, delete
on public.groups
to authenticated;

-- Only allow updates to these group fields.
grant update (
    name,
    description,
    updated_at
)
on public.groups
to authenticated;

-- 4. Group memberships: read-only direct access.
-- Membership changes happen through controlled functions.
grant select on public.group_members
to authenticated;

-- 5. Group invitations intentionally have no direct
-- table privileges. All operations use controlled
-- SECURITY DEFINER functions.
