
-- =========================================================
-- ChipIn: Fix Group Owner Update Policy
-- Allows the current owner to update group details,
-- including after ownership has been transferred.
-- =========================================================

drop policy if exists "Owners can update groups"
on public.groups;

create policy "Owners can update groups"
on public.groups
for update
to authenticated
using (public.is_group_owner(id))
with check (public.is_group_owner(id));
