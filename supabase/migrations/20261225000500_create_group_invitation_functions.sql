
-- =========================================================
-- ChipIn: Group Invitation Functions
-- Secure creation, acceptance, revocation and listing.
-- =========================================================


-- 1. Create a group invitation
create or replace function public.create_group_invitation(
    target_group_id uuid,
    target_invitation_type text,
    target_email text default null,
    invitation_validity_days integer default 7
)
returns table (
    invitation_id uuid,
    invitation_token text,
    invitation_expires_at timestamptz
)
language plpgsql
security definer
set search_path = ''
as $$
declare
    generated_token text;
    normalized_email text;
    new_invitation_id uuid;
    new_expiry timestamptz;
begin
    -- Require authentication.
    if (select auth.uid()) is null then
        raise exception 'Authentication required.';
    end if;

    -- Validate invitation type.
    if target_invitation_type is null
       or target_invitation_type not in ('email', 'link') then
       raise exception 'Invalid invitation type.';
    end if;

    -- Validate expiry duration.
    if invitation_validity_days is null
       or invitation_validity_days < 1
       or invitation_validity_days > 30 then
        raise exception 'Invitation validity must be between 1 and 30 days.';
    end if;

    -- Normalize and validate email invitations.
    if target_invitation_type = 'email' then
        normalized_email := lower(trim(coalesce(target_email, '')));

        if normalized_email = ''
           or normalized_email !~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$' then
            raise exception 'A valid email address is required.';
        end if;
    else
        if target_email is not null
           and trim(target_email) <> '' then
            raise exception 'Link invitations must not contain an email address.';
        end if;

        normalized_email := null;
    end if;

    -- Lock the group first. This keeps invitation operations
    -- consistent when multiple requests happen concurrently.
    perform 1
    from public.groups g
    where g.id = target_group_id
    for update;

    if not found then
        raise exception 'Group not found.';
    end if;

    -- Only the current group owner can create invitations.
    if not public.is_group_owner(target_group_id) then
        raise exception 'Only the group owner can create invitations.';
    end if;

    -- Mark expired pending invitations in this group.
    update public.group_invitations gi
    set status = 'expired'
    where gi.group_id = target_group_id
      and gi.status = 'pending'
      and gi.expires_at <= now();

    -- Generate a cryptographically secure random token.
    generated_token :=
        encode(extensions.gen_random_bytes(32), 'hex');

    -- Store only the SHA-256 hash of the token.
    new_expiry := now() + (invitation_validity_days * interval '1 day');

    insert into public.group_invitations (
        group_id,
        invited_by,
        invitation_type,
        invited_email,
        token_hash,
        expires_at
    )
    values (
        target_group_id,
        (select auth.uid()),
        target_invitation_type,
        normalized_email,
        encode(
            extensions.digest(generated_token, 'sha256'),
            'hex'
        ),
        new_expiry
    )
    returning id into new_invitation_id;

    -- Return the raw token only once.
    return query
    select
        new_invitation_id,
        generated_token,
        new_expiry;
end;
$$;


-- 2. Accept a group invitation
create or replace function public.accept_group_invitation(
    target_invitation_token text
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
    matched_group_id uuid;
    matched_invitation public.group_invitations%rowtype;
    authenticated_user_id uuid;
    authenticated_email text;
    authenticated_email_confirmed_at timestamptz;
begin
    authenticated_user_id := (select auth.uid());

    if authenticated_user_id is null then
        raise exception 'Authentication required.';
    end if;

    if target_invitation_token is null
       or target_invitation_token !~ '^[0-9a-fA-F]{64}$' then
        raise exception 'Invalid or unavailable invitation.';
    end if;

    -- Find the group associated with the token.
    select gi.group_id
    into matched_group_id
    from public.group_invitations gi
    where gi.token_hash = encode(
        extensions.digest(lower(target_invitation_token), 'sha256'),
        'hex'
    );

    if not found then
        raise exception 'Invalid or unavailable invitation.';
    end if;

    -- Lock the group before locking the invitation.
    perform 1
    from public.groups g
    where g.id = matched_group_id
    for update;

    if not found then
        raise exception 'Invalid or unavailable invitation.';
    end if;

    -- Re-read and lock the invitation after acquiring the group lock.
    select gi.*
    into matched_invitation
    from public.group_invitations gi
    where gi.token_hash = encode(
        extensions.digest(lower(target_invitation_token), 'sha256'),
        'hex'
    )
      and gi.group_id = matched_group_id
    for update;

    if not found then
        raise exception 'Invalid or unavailable invitation.';
    end if;

    if matched_invitation.status <> 'pending' then
        raise exception 'This invitation is no longer available.';
    end if;

    -- Expire an invitation if its validity period has passed.
    if matched_invitation.expires_at <= now() then
        update public.group_invitations
        set status = 'expired'
        where id = matched_invitation.id;

        -- Return NULL so the expiry update is committed.
        return null;
    end if;

    -- Email invitations can only be accepted by a user
    -- whose email address has been verified.
    if matched_invitation.invitation_type = 'email' then

        select
            lower(trim(coalesce(u.email, ''))),
            u.email_confirmed_at
        into
            authenticated_email,
            authenticated_email_confirmed_at
        from auth.users u
        where u.id = authenticated_user_id;

        if authenticated_email is null
        or authenticated_email = ''
        or authenticated_email_confirmed_at is null
        or authenticated_email <> matched_invitation.invited_email then

            raise exception
                'This invitation requires a verified matching email address.';
        end if;

    end if;

    -- Add the authenticated user to the group.
    -- An existing membership is left unchanged.
    insert into public.group_members (
        group_id,
        user_id,
        role
    )
    values (
        matched_group_id,
        authenticated_user_id,
        'member'
    )
    on conflict (group_id, user_id) do nothing;

    -- Mark the invitation as accepted.
    update public.group_invitations
    set 
        status = 'accepted',
        accepted_by = authenticated_user_id,
        accepted_at = now()
    where id = matched_invitation.id;

    return matched_group_id;
end;
$$;


-- 3. Revoke a pending group invitation
create or replace function public.revoke_group_invitation(
    target_invitation_id uuid
)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
    matched_group_id uuid;
    matched_invitation public.group_invitations%rowtype;
begin
    if (select auth.uid()) is null then
        raise exception 'Authentication required.';
    end if;

    -- Find the associated group.
    select gi.group_id
    into matched_group_id
    from public.group_invitations gi
    where gi.id = target_invitation_id;

    if not found then
        return false;
    end if;

    -- Lock the group before the invitation.
    perform 1
    from public.groups g
    where g.id = matched_group_id
    for update;

    if not found then
        return false;
    end if;

    -- Lock and re-read the invitation.
    select gi.*
    into matched_invitation
    from public.group_invitations gi
    where gi.id = target_invitation_id
      and gi.group_id = matched_group_id
    for update;

    if not found then
        return false;
    end if;

    if not public.is_group_owner(matched_group_id) then
        raise exception 'Only the group owner can revoke invitations.';
    end if;

    if matched_invitation.status <> 'pending' then
        return false;
    end if;

    if matched_invitation.expires_at <= now() then
        update public.group_invitations
        set status = 'expired'
        where id = target_invitation_id;

        return false;
    end if;

    update public.group_invitations
    set
        status = 'revoked',
        revoked_at = now()
    where id = target_invitation_id;

    return true;
end;
$$;


-- 4. List invitations for a group owner
create or replace function public.list_group_invitations(
    target_group_id uuid
)
returns table (
    invitation_id uuid,
    invitation_type text,
    invited_email text,
    status text,
    expires_at timestamptz,
    created_at timestamptz,
    accepted_by uuid,
    accepted_at timestamptz,
    revoked_at timestamptz
)
language plpgsql
security definer
set search_path = ''
as $$
begin
    if (select auth.uid()) is null then
        raise exception 'Authentication required.';
    end if;

    if not public.is_group_owner(target_group_id) then
        raise exception 'Only the group owner can view invitations.';
    end if;

    return query
    select
        gi.id,
        gi.invitation_type,
        gi.invited_email,
        gi.status,
        gi.expires_at,
        gi.created_at,
        gi.accepted_by,
        gi.accepted_at,
        gi.revoked_at
    from public.group_invitations gi
    where gi.group_id = target_group_id
    order by gi.created_at desc;
end;
$$;


-- 5. Restrict function execution permissions
revoke all on function public.create_group_invitation(
    uuid, text, text, integer
) from public, anon;

grant execute on function public.create_group_invitation(
    uuid, text, text, integer
) to authenticated;


revoke all on function public.accept_group_invitation(text)
from public, anon;

grant execute on function public.accept_group_invitation(text)
to authenticated;


revoke all on function public.revoke_group_invitation(uuid)
from public, anon;

grant execute on function public.revoke_group_invitation(uuid)
to authenticated;


revoke all on function public.list_group_invitations(uuid)
from public, anon;

grant execute on function public.list_group_invitations(uuid)
to authenticated;
