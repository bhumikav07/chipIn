
export type GroupRole = "owner" | "member";

export interface Group {
  id: string;
  name: string;
  description: string | null;
  created_by: string;
  created_at: string;
  updated_at: string;
}

export interface GroupListItem {
  group_id: string;
  group_name: string;
  group_description: string | null;
  created_by: string;
  group_created_at: string;
  my_role: GroupRole;
  member_count: number;
}

export interface GroupMember {
  group_id: string;
  user_id: string;
  role: GroupRole;
}

export interface GroupMemberListItem {
  member_user_id: string;
  display_name: string;
  avatar_url: string | null;
  member_role: GroupRole;
  joined_at: string;
}

export interface CreateGroupInput {
  name: string;
  description?: string | null;
}

export interface UpdateGroupInput {
  groupId: string;
  name: string;
  description?: string | null;
}
