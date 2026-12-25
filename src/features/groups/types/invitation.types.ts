export type InvitationType = "email" | "link";

export type InvitationStatus =
  | "pending"
  | "accepted"
  | "revoked"
  | "expired";

export interface GroupInvitation {
  invitation_id: string;
  invitation_type: InvitationType;
  invited_email: string | null;
  invitation_status: InvitationStatus;
  expires_at: string;
  created_at: string;
  accepted_by: string | null;
  accepted_at: string | null;
  revoked_at: string | null;
}

export interface CreateGroupInvitationInput {
  groupId: string;
  type: InvitationType;
  email?: string;
  validityDays?: number;
}

export interface CreateGroupInvitationResult {
  invitation_id: string;
  invitation_token: string;
  invitation_expires_at: string;
}