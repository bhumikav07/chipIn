
-- =========================================================
-- ChipIn: Enforce Verified Email for Group Invitations
-- Updates invitation acceptance with verified email checks
-- and concurrency-safe processing.
-- =========================================================

create or replace function public.accept_group_invitation(
    target_invitation_token text
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $function$
declare
    current_user_id uuid;
    current_user_email text;
    invitation_record public.group_invitations%rowtype;
    invitation_group_id uuid;
begin
    current_user_id := (select auth.uid());

    if current_user_id is null then
        raise exception 'Authentication required.';
    end if;

    if target_invitation_token is null
       or trim(target_invitation_token) = '' then
        raise exception 'Invalid or expired invitation.';
    end if;

    -- Find the group associated with the token.
    select gi.group_id
    into invitation_group_id
    from public.group_invitations gi
    where gi.token_hash = encode(
        extensions.digest(target_invitation_token, 'sha256'),
        'hex'
    );

    if not found then
        raise exception 'Invalid or expired invitation.';
    end if;

    -- Lock the group first.
    perform 1
    from public.groups g
    where g.id = invitation_group_id
    for update;

    if not found then
        raise exception 'Invalid or expired invitation.';
    end if;

    -- Lock and re-read the invitation.
    select *
    into invitation_record
    from public.group_invitations gi
    where gi.token_hash = encode(
        extensions.digest(target_invitation_token, 'sha256'),
        'hex'
    )
      and gi.group_id = invitation_group_id
    for update;

    if not found
       or invitation_record.status <> 'pending' then
        raise exception 'Invalid or expired invitation.';
    end if;

    -- Record expiration.
    if invitation_record.expires_at <= now() then
        update public.group_invitations
        set status = 'expired'
        where id = invitation_record.id;

        return null;
    end if;

    -- Validate verified email for email invitations.
    if invitation_record.invitation_type = 'email' then

        select lower(trim(coalesce(u.email, '')))
        into current_user_email
        from auth.users u
        where u.id = current_user_id
          and u.email_confirmed_at is not null;

        if not found
           or current_user_email = ''
           or current_user_email <> invitation_record.invited_email then
            raise exception 'A verified matching email address is required to accept this invitation.';
        end if;

    end if;

    -- Add membership.
    insert into public.group_members (
        group_id,
        user_id,
        role
    )
    values (
        invitation_record.group_id,
        current_user_id,
        'member'
    )
    on conflict (group_id, user_id) do nothing;

    -- Mark invitation as accepted.
    update public.group_invitations
    set
        status = 'accepted',
        accepted_by = current_user_id,
        accepted_at = now()
    where id = invitation_record.id;

    return invitation_record.group_id;
end;
$function$;
