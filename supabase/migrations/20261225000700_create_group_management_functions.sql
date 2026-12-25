
-- =========================================================
-- ChipIn: Group Management Functions
-- Group CRUD, membership management and ownership transfer.
-- =========================================================


-- 1. List members of a group
create or replace function public.list_group_members(
    target_group_id uuid
)
returns table (
    member_user_id uuid,
    display_name text,
    avatar_url text,
    member_role text,
    joined_at timestamptz
)
language plpgsql
security definer
set search_path = ''
as $$
begin
    if (select auth.uid()) is null then
        raise exception 'Authentication required.';
    end if;

    if not public.is_group_member(target_group_id) then
        raise exception 'You are not a member of this group.';
    end if;

    return query
    select
        gm.user_id,
        p.display_name,
        p.avatar_url,
        gm.role,
        gm.joined_at
    from public.group_members gm
    join public.profiles p
        on p.id = gm.user_id
    where gm.group_id = target_group_id
    order by
        case when gm.role = 'owner' then 0 else 1 end,
        gm.joined_at;
end;
$$;


-- 2. List groups belonging to the authenticated user
create or replace function public.list_my_groups()
returns table (
    group_id uuid,
    name text,
    description text,
    created_by uuid,
    created_at timestamptz,
    my_role text,
    member_count bigint
)
language plpgsql
security definer
set search_path = ''
as $$
declare
    current_user_id uuid;
begin
    current_user_id := (select auth.uid());

    if current_user_id is null then
        raise exception 'Authentication required.';
    end if;

    return query
    select
        g.id,
        g.name,
        g.description,
        g.created_by,
        g.created_at,
        my_membership.role,
        (
            select count(*)
            from public.group_members gm_count
            where gm_count.group_id = g.id
        )
    from public.groups g
    join public.group_members my_membership
        on my_membership.group_id = g.id
       and my_membership.user_id = current_user_id
    order by g.created_at desc;
end;
$$;


-- 3. Create a group
create or replace function public.create_group(
    target_name text,
    target_description text default null
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
    current_user_id uuid;
    normalized_name text;
    new_group_id uuid;
begin
    current_user_id := (select auth.uid());

    if current_user_id is null then
        raise exception 'Authentication required.';
    end if;

    normalized_name := trim(coalesce(target_name, ''));

    if char_length(normalized_name) < 2
       or char_length(normalized_name) > 80 then
        raise exception 'Group name must be between 2 and 80 characters.';
    end if;

    if target_description is not null
       and char_length(target_description) > 500 then
        raise exception 'Group description cannot exceed 500 characters.';
    end if;

    insert into public.groups (
        name,
        description,
        created_by
    )
    values (
        normalized_name,
        nullif(trim(target_description), ''),
        current_user_id
    )
    returning id into new_group_id;

    -- The on_group_created trigger automatically
    -- adds the creator as the group owner.

    return new_group_id;
end;
$$;


-- 4. Update a group
create or replace function public.update_group(
    target_group_id uuid,
    target_name text,
    target_description text default null
)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
    normalized_name text;
begin
    if (select auth.uid()) is null then
        raise exception 'Authentication required.';
    end if;

    normalized_name := trim(coalesce(target_name, ''));

    if char_length(normalized_name) < 2
       or char_length(normalized_name) > 80 then
        raise exception 'Group name must be between 2 and 80 characters.';
    end if;

    if target_description is not null
       and char_length(target_description) > 500 then
        raise exception 'Group description cannot exceed 500 characters.';
    end if;

    -- Lock the group before checking ownership.
    perform 1
    from public.groups g
    where g.id = target_group_id
    for update;

    if not found then
        return false;
    end if;

    if not public.is_group_owner(target_group_id) then
        raise exception 'Only the group owner can update this group.';
    end if;

    update public.groups
    set
        name = normalized_name,
        description = nullif(trim(target_description), ''),
        updated_at = now()
    where id = target_group_id;

    return true;
end;
$$;


-- 5. Delete a group
create or replace function public.delete_group(
    target_group_id uuid
)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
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
        return false;
    end if;

    if not public.is_group_owner(target_group_id) then
        raise exception 'Only the group owner can delete this group.';
    end if;

    delete from public.groups
    where id = target_group_id;

    return found;
end;
$$;


-- 6. Remove a member from a group (owner only)
create or replace function public.remove_group_member(
    target_group_id uuid,
    target_user_id uuid
)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
begin
    if (select auth.uid()) is null then
        raise exception 'Authentication required.';
    end if;

    -- Lock the group first to serialize membership changes.
    perform 1
    from public.groups g
    where g.id = target_group_id
    for update;

    if not found then
        return false;
    end if;

    if not public.is_group_owner(target_group_id) then
        raise exception 'Only the group owner can remove members.';
    end if;

    if target_user_id = (select auth.uid()) then
        raise exception 'The group owner cannot remove themselves. Transfer ownership or delete the group instead.';
    end if;

    delete from public.group_members
    where group_id = target_group_id
      and user_id = target_user_id
      and role = 'member';

    return found;
end;
$$;


-- 7. Leave a group (member only)
create or replace function public.leave_group(
    target_group_id uuid
)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
    current_user_id uuid;
    current_role text;
begin
    current_user_id := (select auth.uid());

    if current_user_id is null then
        raise exception 'Authentication required.';
    end if;

    -- Lock the group first to serialize membership changes.
    perform 1
    from public.groups g
    where g.id = target_group_id
    for update;

    if not found then
        return false;
    end if;

    select gm.role
    into current_role
    from public.group_members gm
    where gm.group_id = target_group_id
      and gm.user_id = current_user_id
    for update;

    if not found then
        return false;
    end if;

    if current_role = 'owner' then
        raise exception 'Group owners must transfer ownership or delete the group before leaving.';
    end if;

    delete from public.group_members
    where group_id = target_group_id
      and user_id = current_user_id
      and role = 'member';

    return found;
end;
$$;


-- 8. Transfer group ownership
create or replace function public.transfer_group_ownership(
    target_group_id uuid,
    target_user_id uuid
)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
    current_user_id uuid;
    target_role text;
begin
    current_user_id := (select auth.uid());

    if current_user_id is null then
        raise exception 'Authentication required.';
    end if;

    if target_user_id is null
       or target_user_id = current_user_id then
        raise exception 'Select another group member to transfer ownership.';
    end if;

    -- Lock the group first to serialize ownership changes.
    perform 1
    from public.groups g
    where g.id = target_group_id
    for update;

    if not found then
        return false;
    end if;

    if not public.is_group_owner(target_group_id) then
        raise exception 'Only the current group owner can transfer ownership.';
    end if;

    -- Lock and validate the target membership.
    select gm.role
    into target_role
    from public.group_members gm
    where gm.group_id = target_group_id
      and gm.user_id = target_user_id
    for update;

    if not found then
        raise exception 'The selected user is not a member of this group.';
    end if;

    if target_role = 'owner' then
        raise exception 'The selected user is already the group owner.';
    end if;

    -- Demote the current owner first to satisfy the
    -- unique partial index allowing only one owner.
    update public.group_members
    set role = 'member'
    where group_id = target_group_id
      and user_id = current_user_id
      and role = 'owner';

    if not found then
        raise exception 'Current group ownership could not be verified.';
    end if;

    -- Promote the selected member.
    update public.group_members
    set role = 'owner'
    where group_id = target_group_id
      and user_id = target_user_id
      and role = 'member';

    if not found then
        raise exception 'Ownership transfer could not be completed.';
    end if;

    return true;
end;
$$;


-- 9. Restrict function execution permissions

revoke all on function public.list_group_members(uuid)
from public, anon;
grant execute on function public.list_group_members(uuid)
to authenticated;

revoke all on function public.list_my_groups()
from public, anon;
grant execute on function public.list_my_groups()
to authenticated;

revoke all on function public.create_group(text, text)
from public, anon;
grant execute on function public.create_group(text, text)
to authenticated;

revoke all on function public.update_group(uuid, text, text)
from public, anon;
grant execute on function public.update_group(uuid, text, text)
to authenticated;

revoke all on function public.delete_group(uuid)
from public, anon;
grant execute on function public.delete_group(uuid)
to authenticated;

revoke all on function public.remove_group_member(uuid, uuid)
from public, anon;
grant execute on function public.remove_group_member(uuid, uuid)
to authenticated;

revoke all on function public.leave_group(uuid)
from public, anon;
grant execute on function public.leave_group(uuid)
to authenticated;

revoke all on function public.transfer_group_ownership(uuid, uuid)
from public, anon;
grant execute on function public.transfer_group_ownership(uuid, uuid)
to authenticated;
