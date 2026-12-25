import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Users, Pencil, Trash2, UserPlus } from "lucide-react";

import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

import DeleteGroupDialog from "../components/DeleteGroupDialog";
import EditGroupDialog from "../components/EditGroupDialog";
import InviteMembersDialog from "../components/InviteMembersDialog";
import InvitationList from "../components/InvitationList";

import { groupService } from "../services/groupService";

import type {
  Group,
  GroupMemberListItem,
} from "../types/group.types";

export default function GroupDetailsPage() {
  const { groupId } = useParams<{ groupId: string }>();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<"members" | "invitations">("members");

  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [inviteDialogOpen, setInviteDialogOpen] = useState(false);

  const [group, setGroup] = useState<Group | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [members, setMembers] = useState<GroupMemberListItem[]>([]);
  const [membersLoading, setMembersLoading] = useState(true);
  const [membersError, setMembersError] = useState<string | null>(null);

  // Identify the current user's membership and role.
  const currentUserMembership = members.find(
    (member) => member.member_user_id === user?.id
  );

  const isOwner = currentUserMembership?.member_role === "owner";

  // Fetch group details.
  useEffect(() => {
    const fetchGroup = async () => {
      if (!groupId) {
        setError("Invalid group ID.");
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError(null);

        const data = await groupService.getGroupById(groupId);

        if (!data) {
          setError("Group not found or you don't have access to it.");
          return;
        }

        setGroup(data);
      } catch (err) {
        console.error("Failed to fetch group:", err);
        setError("Unable to load group details. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    void fetchGroup();
  }, [groupId]);

  // Fetch group members.
  useEffect(() => {
    const fetchMembers = async () => {
      if (!groupId) {
        setMembersError("Invalid group ID.");
        setMembersLoading(false);
        return;
      }

      try {
        setMembersLoading(true);
        setMembersError(null);

        const data = await groupService.getGroupMembers(groupId);
        setMembers(data);
      } catch (err) {
        console.error("Failed to fetch group members:", err);
        setMembersError("Unable to load group members.");
      } finally {
        setMembersLoading(false);
      }
    };

    void fetchMembers();
  }, [groupId]);

  // Refresh group details after a successful update.
  const refreshGroup = useCallback(async () => {
    if (!groupId) return;

    const updatedGroup = await groupService.getGroupById(groupId);

    if (!updatedGroup) {
      throw new Error("Unable to refresh group details.");
    }

    setGroup(updatedGroup);
  }, [groupId]);

  return (
    <div className="mx-auto w-full max-w-7xl space-y-6 p-4 sm:p-6 lg:p-8">
      {/* Back navigation */}
      <Link
        to="/groups"
        aria-label="Back to Groups"
        title="Back to Groups"
        className="inline-flex size-10 items-center justify-center rounded-full border border-border bg-white text-[#4E2A7A] shadow-sm transition hover:bg-[#4E2A7A]/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4E2A7A]"
      >
        <ArrowLeft size={20} />
      </Link>

      {/* Page heading */}
      <div>
        <h1 className="text-2xl font-semibold text-[#241B2E] sm:text-3xl">
          Group Details
        </h1>

        <p className="mt-1 text-sm text-muted-foreground">
          Manage your group and shared expenses.
        </p>
      </div>

      {/* Loading state */}
      {loading && (
        <Card>
          <CardContent className="space-y-4 p-6">
            <div className="h-6 w-48 animate-pulse rounded bg-muted" />
            <div className="h-4 w-72 animate-pulse rounded bg-muted" />
          </CardContent>
        </Card>
      )}

      {/* Error state */}
      {!loading && error && (
        <Card>
          <CardContent className="py-10 text-center">
            <p className="text-sm text-red-600">{error}</p>

            <Link
              to="/groups"
              className="mt-4 inline-block text-sm font-medium text-[#4E2A7A] hover:underline"
            >
              Return to Groups
            </Link>
          </CardContent>
        </Card>
      )}

      {/* Group overview and members */}
      {!loading && !error && group && (
        <>
          {/* Group overview */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between gap-4">
                <CardTitle className="flex min-w-0 items-center gap-3">
                  <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-[#4E2A7A]/10 text-[#4E2A7A]">
                    <Users size={22} />
                  </div>

                  <span className="truncate">{group.name}</span>
                </CardTitle>

                {/* Owner actions */}
                {isOwner && (
                  <div className="flex shrink-0 items-center gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      size="icon"
                      aria-label="Edit group"
                      title="Edit group"
                      onClick={() => setEditDialogOpen(true)}
                    >
                      <Pencil size={17} />
                    </Button>

                    <Button
                      type="button"
                      variant="outline"
                      size="icon"
                      aria-label="Delete group"
                      title="Delete group"
                      onClick={() => setDeleteDialogOpen(true)}
                      className="border-red-200 text-red-600 hover:bg-red-50 hover:text-red-700"
                    >
                      <Trash2 size={17} />
                    </Button>
                  </div>
                )}
              </div>
            </CardHeader>

            <CardContent className="space-y-5">
              <p className="text-sm text-muted-foreground">
                {group.description || "No description added."}
              </p>
            </CardContent>
          </Card>

          
            {/* Group tabs */}
            <Card className="overflow-hidden">
            <div className="border-b">
                <div className="flex overflow-x-auto scrollbar-hide">
                <button
                    type="button"
                    onClick={() => setActiveTab("members")}
                    className={`relative flex shrink-0 items-center gap-2 px-6 py-4 text-sm font-medium transition-colors ${
                    activeTab === "members"
                        ? "text-[#4E2A7A]"
                        : "text-muted-foreground hover:text-[#4E2A7A]"
                    }`}
                >
                    <Users size={17} />
                    Members
                    <span className="rounded-full bg-[#4E2A7A]/10 px-2 py-0.5 text-xs text-[#4E2A7A]">
                    {members.length}
                    </span>

                    {activeTab === "members" && (
                    <span className="absolute inset-x-0 bottom-0 h-0.5 bg-[#4E2A7A]" />
                    )}
                </button>

                {isOwner && (
                    <button
                    type="button"
                    onClick={() => setActiveTab("invitations")}
                    className={`relative flex shrink-0 items-center gap-2 px-6 py-4 text-sm font-medium transition-colors ${
                        activeTab === "invitations"
                        ? "text-[#4E2A7A]"
                        : "text-muted-foreground hover:text-[#4E2A7A]"
                    }`}
                    >
                    Invitations

                    {activeTab === "invitations" && (
                        <span className="absolute inset-x-0 bottom-0 h-0.5 bg-[#4E2A7A]" />
                    )}
                    </button>
                )}
                </div>
            </div>

            <CardContent className="p-5 sm:p-6">
                {activeTab === "members" && (
                <div className="space-y-5">
                    <div className="flex items-center justify-between gap-3">
                    <div>
                        <h3 className="font-semibold text-[#241B2E]">
                        Group Members
                        </h3>
                    </div>

                    {isOwner && (
                        <Button
                        type="button"
                        onClick={() => setInviteDialogOpen(true)}
                        className="shrink-0 bg-[#4E2A7A] text-white hover:bg-[#3D2160]"
                        >
                        <UserPlus size={17} />
                        Invite
                        </Button>
                    )}
                    </div>
                    <div className="border-b border-gray-200" />
                    {membersLoading ? (
                    <div className="space-y-4">
                        {[1, 2].map((item) => (
                        <div
                            key={item}
                            className="h-14 animate-pulse rounded-lg bg-muted"
                        />
                        ))}
                    </div>
                    ) : membersError ? (
                    <p role="alert" className="text-sm text-red-600">
                        {membersError}
                    </p>
                    ) : members.length === 0 ? (
                    <p className="text-sm text-muted-foreground">
                        No members found.
                    </p>
                    ) : (
                    <div className="divide-y">
                        {members.map((member) => (
                        <div
                            key={member.member_user_id}
                            className="flex items-center justify-between gap-3 py-4 first:pt-0 last:pb-0"
                        >
                            <div className="flex min-w-0 items-center gap-3">
                            {member.avatar_url ? (
                                <img
                                src={member.avatar_url}
                                alt=""
                                className="size-11 rounded-full object-cover"
                                />
                            ) : (
                                <div className="flex size-11 shrink-0 items-center justify-center rounded-full bg-[#4E2A7A]/10 font-semibold text-[#4E2A7A]">
                                {member.display_name
                                    .trim()
                                    .charAt(0)
                                    .toUpperCase()}
                                </div>
                            )}

                            <div className="min-w-0">
                                <p className="truncate text-sm font-medium text-[#241B2E]">
                                {member.display_name}
                                </p>
                            </div>
                            </div>

                            <span className="shrink-0 rounded-full bg-[#4E2A7A]/10 px-3 py-1 text-xs font-medium capitalize text-[#4E2A7A]">
                            {member.member_role}
                            </span>
                        </div>
                        ))}
                    </div>
                    )}
                </div>
                )}

                {activeTab === "invitations" && isOwner && (
                <InvitationList groupId={group.id} />
                )}
            </CardContent>
            </Card>
        </>
      )}

      {/* Edit and Delete dialogs */}
      {group && (
        <>
          <EditGroupDialog
            open={editDialogOpen}
            onOpenChange={setEditDialogOpen}
            groupId={group.id}
            currentName={group.name}
            currentDescription={group.description}
            onGroupUpdated={refreshGroup}
          />

          <DeleteGroupDialog
            open={deleteDialogOpen}
            onOpenChange={setDeleteDialogOpen}
            groupId={group.id}
            groupName={group.name}
            onGroupDeleted={() =>
              navigate("/groups", { replace: true })
            }
          />

          <InviteMembersDialog
          open={inviteDialogOpen}
          onOpenChange={setInviteDialogOpen}
          groupId={group.id}
          />
        </>
      )}
    </div>
  );
}
