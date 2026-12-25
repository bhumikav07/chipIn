import { useCallback, useEffect, useState } from "react";
import { Loader2, Mail, Link2, RefreshCw, XCircle } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

import { groupService } from "../services/groupService";
import type { GroupInvitation } from "../types/invitation.types";

interface InvitationListProps {
  groupId: string;
}

const statusStyles: Record<string, string> = {
  pending: "bg-amber-100 text-amber-800",
  accepted: "bg-green-100 text-green-800",
  revoked: "bg-gray-100 text-gray-700",
  expired: "bg-red-100 text-red-800",
};

export default function InvitationList({
  groupId,
}: InvitationListProps) {
  const [invitations, setInvitations] = useState<GroupInvitation[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [revokingId, setRevokingId] = useState<string | null>(null);

  const fetchInvitations = useCallback(async () => {
    try {
      setError(null);
      const data = await groupService.getGroupInvitations(groupId);
      setInvitations(data);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load invitations."
      );
    } finally {
      setLoading(false);
    }
  }, [groupId]);

  useEffect(() => {
    void fetchInvitations();
  }, [fetchInvitations]);

  const handleRevoke = async (invitationId: string) => {
    const confirmed = window.confirm(
      "Are you sure you want to revoke this invitation?"
    );

    if (!confirmed) return;

    try {
      setRevokingId(invitationId);
      setError(null);

      await groupService.revokeInvitation(invitationId);
      await fetchInvitations();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to revoke invitation."
      );
    } finally {
      setRevokingId(null);
    }
  };

  const formatDate = (value: string) => {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Unknown";
  }

  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  }).format(date);
    };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between gap-3">
          <CardTitle>Invitations</CardTitle>

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => void fetchInvitations()}
            disabled={loading}
          >
            <RefreshCw size={15} className="mr-2" />
            Refresh
          </Button>
        </div>
      </CardHeader>

      <CardContent>
        {loading ? (
          <div className="flex justify-center py-8">
            <Loader2 className="animate-spin text-[#4E2A7A]" />
          </div>
        ) : error && invitations.length === 0 ? (
          <div className="space-y-3 py-4 text-center">
            <p className="text-sm text-red-600">{error}</p>
            <Button variant="outline" onClick={() => void fetchInvitations()}>
              Try again
            </Button>
          </div>
        ) : invitations.length === 0 ? (
          <p className="py-6 text-center text-sm text-gray-500">
            No invitations have been created for this group yet.
          </p>
        ) : (
          <div className="space-y-3">
            {error && (
              <p className="text-sm text-red-600">{error}</p>
            )}

            {invitations.map((invitation) => {
              const canRevoke =
                invitation.invitation_status === "pending" &&
                new Date(invitation.expires_at).getTime() > Date.now();

              return (
                <div
                  key={invitation.invitation_id}
                  className="flex flex-col gap-3 rounded-lg border p-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0 space-y-2">
                    <div className="flex items-center gap-2">
                      {invitation.invitation_type === "email" ? (
                        <Mail size={16} className="text-gray-500" />
                      ) : (
                        <Link2 size={16} className="text-gray-500" />
                      )}

                      <span className="font-medium">
                        {invitation.invitation_type === "email"
                          ? invitation.invited_email
                          : "Shareable link"}
                      </span>

                      <span
                        className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold capitalize ${
                            statusStyles[invitation.invitation_status]??
                            "bg-gray-100 text-gray-700"
                        }`}
                        >
                        {invitation.invitation_status || "Unknown"}
                      </span>   
                    </div>

                    <div className="space-y-1 text-xs text-gray-500">
                      <p>Created: {formatDate(invitation.created_at)}</p>
                      <p>Expires: {formatDate(invitation.expires_at)}</p>

                      {invitation.accepted_at && (
                        <p>
                          Accepted: {formatDate(invitation.accepted_at)}
                        </p>
                      )}
                    </div>
                  </div>

                  {canRevoke && (
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      disabled={revokingId === invitation.invitation_id}
                      onClick={() =>
                        void handleRevoke(invitation.invitation_id)
                      }
                      className="shrink-0 text-red-600 hover:text-red-700"
                    >
                      {revokingId === invitation.invitation_id ? (
                        <Loader2 size={15} className="mr-2 animate-spin" />
                      ) : (
                        <XCircle size={15} className="mr-2" />
                      )}
                      Revoke
                    </Button>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
