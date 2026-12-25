
-- =========================================================
-- ChipIn: Group Invitations
-- Creates the group invitation table and access restrictions.
-- =========================================================

-- 1. Create group_invitations table
create table public.group_invitations (
    id uuid primary key default gen_random_uuid(),

    group_id uuid not null
        references public.groups(id) on delete cascade,

    invited_by uuid
        references auth.users(id) on delete set null,

    invitation_type text not null,

    invited_email text,

    -- Only the hash is stored. The original token is returned
    -- once when the invitation is created.
    token_hash text not null unique,

    status text not null default 'pending',

    expires_at timestamptz not null,

    accepted_by uuid
        references auth.users(id) on delete set null,

    accepted_at timestamptz,

    created_at timestamptz not null default now(),

    revoked_at timestamptz,

    -- Invitation type must be email or link.
    constraint invitation_type_check
        check (invitation_type in ('email', 'link')),

    -- Email invitations require an email address.
    -- Link invitations must not have an email address.
    constraint invitation_email_check
        check (
            (invitation_type = 'email' and invited_email is not null)
            or
            (invitation_type = 'link' and invited_email is null)
        ),

    -- Supported invitation lifecycle states.
    constraint invitation_status_check
        check (
            status in ('pending', 'accepted', 'revoked', 'expired')
        ),

    -- Store email addresses in normalized form.
    constraint invitation_email_format_check
        check (
            invited_email is null
            or invited_email = lower(trim(invited_email))
        )
);

-- 2. Create indexes
create index group_invitations_group_id_idx
    on public.group_invitations(group_id);

create index group_invitations_status_expiry_idx
    on public.group_invitations(status, expires_at);

-- Prevent duplicate pending email invitations
-- for the same group and email address.
create unique index group_invitations_pending_email_idx
    on public.group_invitations(group_id, invited_email)
    where invitation_type = 'email'
      and status = 'pending';

-- 3. Enable Row Level Security
alter table public.group_invitations
enable row level security;

-- 4. Restrict direct table access.
-- Invitation operations will be handled through
-- controlled SECURITY DEFINER database functions.
revoke all on public.group_invitations
from anon, authenticated;
