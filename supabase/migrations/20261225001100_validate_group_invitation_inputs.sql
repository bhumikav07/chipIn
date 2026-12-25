
-- =========================================================
-- ChipIn: Validate Group Invitation Inputs
-- Strengthens invitation validation and preserves
-- concurrency-safe invitation creation.
-- =========================================================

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
as $function$
declare
    generated_token text;
    normalized_email text;
    new_invitation_id uuid;
    new_expiry timestamptz;
begin
    if (select auth.uid()) is null then
        raise exception 'Authentication required.';
    end if;

    if target_invitation_type is null
       or target_invitation_type not in ('email', 'link') then
        raise exception 'Invalid invitation type.';
    end if;

    if invitation_validity_days is null
       or invitation_validity_days < 1
       or invitation_validity_days > 30 then
        raise exception 'Invitation validity must be between 1 and 30 days.';
    end if;

    -- Lock the group while processing its invitations.
    perform 1
    from public.groups g
    where g.id = target_group_id
    for update;

    if not found then
        raise exception 'Group not found.';
    end if;

    if not public.is_group_owner(target_group_id) then
        raise exception 'Only group owners can create invitations.';
    end if;

    -- Validate and normalize email invitations.
    if target_invitation_type = 'email' then
        normalized_email := lower(trim(target_email));

        if normalized_email is null
           or normalized_email = ''
           or normalized_email !~ '^[A-Za-z0-9.!#$%&''*+/=?^_`{|}~-]+@[A-Za-z0-9-]+(\.[A-Za-z0-9-]+)+$' then
            raise exception 'A valid email address is required.';
        end if;
    else
        if target_email is not null then
            raise exception 'Email must not be supplied for link invitations.';
        end if;

        normalized_email := null;
    end if;

    -- Mark expired pending invitations in this group.
    update public.group_invitations
    set status = 'expired'
    where group_id = target_group_id
      and status = 'pending'
      and expires_at <= now();

    -- Generate a cryptographically secure token.
    generated_token := encode(
        extensions.gen_random_bytes(32),
        'hex'
    );

    new_expiry := now() + make_interval(days => invitation_validity_days);

    -- Store only the token hash.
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
$function$;
