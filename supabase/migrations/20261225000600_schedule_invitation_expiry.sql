
-- =========================================================
-- ChipIn: Automatic Group Invitation Expiry
-- Expires pending invitations and schedules hourly cleanup.
-- =========================================================


-- 1. Create the invitation expiry function
create or replace function public.expire_group_invitations()
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
    expired_count integer;
begin
    update public.group_invitations
    set status = 'expired'
    where status = 'pending'
      and expires_at <= now();

    get diagnostics expired_count = row_count;

    return expired_count;
end;
$$;


-- 2. Restrict execution permissions.
-- Only the database owner/maintenance context should run this.
revoke all on function public.expire_group_invitations()
from public, anon, authenticated;


-- 3. Schedule the expiry function to run hourly.
-- Avoid creating duplicate jobs with the same name.
do $$
begin
    if not exists (
        select 1
        from cron.job
        where jobname = 'chipin-expire-group-invitations'
    ) then
        perform cron.schedule(
            'chipin-expire-group-invitations',
            '0 * * * *',
            'select public.expire_group_invitations();'
        );
    end if;
end;
$$;
