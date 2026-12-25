import { supabase } from "@/lib/supabaseClient";
import type {
  Group,
  CreateGroupInput,
  GroupListItem,
  GroupMemberListItem,
  UpdateGroupInput,
} from "../types/group.types";
import type {
  CreateGroupInvitationInput,
  CreateGroupInvitationResult,
  GroupInvitation,
} from "../types/invitation.types";

export const groupService = {
  async getMyGroups(): Promise<GroupListItem[]> {
    const { data, error } = await supabase.rpc("list_my_groups");

    if (error) {
      throw error;
    }

    return (data ?? []) as GroupListItem[];
  },

  async getGroupById(groupId: string): Promise<Group | null> {
    const { data, error } = await supabase
        .from("groups")
        .select("id, name, description, created_by, created_at, updated_at")
        .eq("id", groupId)
        .maybeSingle();

    if (error) {
        throw error;
    }
    return data as Group | null;
  },

    async createInvitation(
    input: CreateGroupInvitationInput
    ): Promise<CreateGroupInvitationResult> {
    const { data, error } = await supabase.rpc(
        "create_group_invitation",
        {
        target_group_id: input.groupId,
        target_invitation_type: input.type,
        target_email: input.type === "email"
            ? input.email?.trim().toLowerCase()
            : null,
        invitation_validity_days: input.validityDays ?? 7,
        }
    );

    if (error) {
        throw error;
    }

    const invitation = data?.[0] as
        | CreateGroupInvitationResult
        | undefined;

    if (!invitation) {
        throw new Error("Invitation creation did not return a result.");
    }

    return invitation;
    },

    async getGroupInvitations(groupId: string): Promise<GroupInvitation[]> {
    const { data, error } = await supabase.rpc("list_group_invitations", {
        target_group_id: groupId,
    });

    if (error) throw error;

    console.log("Raw invitation RPC response:", data);

    return (data ?? []) as GroupInvitation[];
    },

    async revokeInvitation(invitationId: string): Promise<void> {
    const { data, error } = await supabase.rpc(
        "revoke_group_invitation",
        {
        target_invitation_id: invitationId,
        }
    );
    if (error) {
        throw error;
    }
    if (!data) {
        throw new Error(
        "Invitation could not be revoked. It may no longer be pending."
        );
    }
    },

    async acceptInvitation(token: string): Promise<string> {
    const { data, error } = await supabase.rpc(
        "accept_group_invitation",
        {
        target_invitation_token: token,
        }
    );

    if (error) {
        throw error;
    }

    if (!data) {
        throw new Error("This invitation is invalid, expired, or has already been used.");
    }

    return data;
    },
    
  async getGroupMembers(
    groupId: string
    ): Promise<GroupMemberListItem[]> {
    const { data, error } = await supabase.rpc("list_group_members", {
        target_group_id: groupId,
    });

    if (error) {
        throw error;
    }
    return (data ?? []) as GroupMemberListItem[];
  },

  async createGroup(input: CreateGroupInput): Promise<string> {
    const { data, error } = await supabase.rpc("create_group", {
      target_name: input.name.trim(),
      target_description: input.description?.trim() || null,
    });

    if (error) {
      throw error;
    }

    if (!data) {
      throw new Error("Group creation did not return an ID.");
    }

    return data;
  },

  async updateGroup(input: UpdateGroupInput): Promise<void> {
    const { data, error } = await supabase.rpc("update_group", {
      target_group_id: input.groupId,
      target_name: input.name.trim(),
      target_description: input.description?.trim() || null,
    });

    if (error) {
      throw error;
    }

    if (!data) {
      throw new Error("Group could not be updated.");
    }
  },

  async deleteGroup(groupId: string): Promise<void> {
    const { data, error } = await supabase.rpc("delete_group", {
      target_group_id: groupId,
    });

    if (error) {
      throw error;
    }

    if (!data) {
      throw new Error("Group could not be deleted.");
    }
  },
};
