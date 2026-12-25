-- =========================================================
-- ChipIn: Fix Group Management Concurrency
-- Ensures group-level locking and reliable membership changes.
-- =========================================================


-- 1. Update a group
create or replace function public.update_group(
    target_group_id uuid,
    target_name text,
    target_description text default null
)
returns boolean
language plpgsql
security definer
set search_path = ''
as $function$
declare
    normalized_name text;
    normalized_description text;
begin
    if (select auth.uid()) is null then
        raise exception 'Authentication required.';
    end if;

    -- Lock the group before checking ownership.
    perform 1
    from public.groups g
    where g.id = target_group_id
    for update;

    if not found then
        raise exception 'Group not found.';
    end if;

    -- Verify ownership after acquiring the lock.
    if not public.is_group_owner(target_group_id) then
        raise exception 'Only group owners can update this group.';
    end if;

    normalized_name := trim(coalesce(target_name, ''));

    normalized_description := nullif(
        trim(coalesce(target_description, '')),
        ''
    );

    if char_length(normalized_name) < 2
       or char_length(normalized_name) > 80 then
        raise exception 'Group name must be between 2 and 80 characters.';
    end if;

    if normalized_description is not null
       and char_length(normalized_description) > 500 then
        raise exception 'Group description cannot exceed 500 characters.';
    end if;

    update public.groups
    set
        name = normalized_name,
        description = normalized_description,
        updated_at = now()
    where id = target_group_id;

    return true;
end;
$function$;


-- 2. Delete a group
create or replace function public.delete_group(
    target_group_id uuid
)
returns boolean
language plpgsql
security definer
set search_path = ''
as $function$
declare
    deleted_group_id uuid;
begin
    if (select auth.uid()) is null then
        raise exception 'Authentication required.';
    end if;

    -- Lock the group before checking ownership.
    perform 1
    from public.groups g
    where g.id = target_group_id
    for update;

    if not found then
        raise exception 'Group not found.';
    end if;

    -- Verify ownership after acquiring the lock.
    if not public.is_group_owner(target_group_id) then
        raise exception 'Only group owners can delete this group.';
    end if;

    -- Delete the group.
    delete from public.groups
    where id = target_group_id
    returning id into deleted_group_id;

    if deleted_group_id is null then
        raise exception 'Group could not be deleted.';
    end if;

    return true;
end;
$function$;


-- 3. Remove a group member
create or replace function public.remove_group_member(
    target_group_id uuid,
    target_user_id uuid
)
returns boolean
language plpgsql
security definer
set search_path = ''
as $function$
declare
    current_user_id uuid;
    removed_user_id uuid;
begin
    current_user_id := (select auth.uid());

    if current_user_id is null then
        raise exception 'Authentication required.';
    end if;

    -- Lock the group before checking ownership.
    perform 1
    from public.groups g
    where g.id = target_group_id
    for update;

    if not found then
        raise exception 'Group not found.';
    end if;

    -- Verify ownership after acquiring the lock.
    if not public.is_group_owner(target_group_id) then
        raise exception 'Only group owners can remove members.';
    end if;

    if target_user_id is null
       or target_user_id = current_user_id then
        raise exception 'Owners cannot remove themselves.';
    end if;

    delete from public.group_members
    where group_id = target_group_id
      and user_id = target_user_id
      and role = 'member'
    returning user_id into removed_user_id;

    if removed_user_id is null then
        raise exception 'Group member not found.';
    end if;

    return true;
end;
$function$;


-- 4. Leave a group
create or replace function public.leave_group(
    target_group_id uuid
)
returns boolean
language plpgsql
security definer
set search_path = ''
as $function$
declare
    current_user_id uuid;
    removed_user_id uuid;
begin
    current_user_id := (select auth.uid());

    if current_user_id is null then
        raise exception 'Authentication required.';
    end if;

    -- Lock the group before checking membership and ownership.
    perform 1
    from public.groups g
    where g.id = target_group_id
    for update;

    if not found then
        raise exception 'Group not found.';
    end if;

    -- Verify the user is not the owner.
    if public.is_group_owner(target_group_id) then
        raise exception 'Group owners must transfer ownership before leaving.';
    end if;

    -- Remove the current user's membership.
    delete from public.group_members
    where group_id = target_group_id
      and user_id = current_user_id
      and role = 'member'
    returning user_id into removed_user_id;

    if removed_user_id is null then
        raise exception 'You are not a member of this group.';
    end if;

    return true;
end;
$function$;