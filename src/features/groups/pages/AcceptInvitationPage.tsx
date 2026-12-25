import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { CheckCircle2, Link2, Loader2, Users, XCircle } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

import { groupService } from "../services/groupService";

export default function AcceptInvitationPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const token = searchParams.get("token");

  const [accepting, setAccepting] = useState(false);
  const [error, setError] = useState("");

  const handleAcceptInvitation = async () => {
    if (!token || accepting) return;

    setAccepting(true);
    setError("");

    try {
      const groupId = await groupService.acceptInvitation(token);

      navigate(`/groups/${groupId}`, { replace: true });
    } catch (err) {
      console.error("Invitation acceptance error:", err);

      setError(
        "We couldn't accept this invitation. It may be invalid, expired, revoked, or already used. Please ask the group owner for a new invitation."
      );
    } finally {
      setAccepting(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#FAF9FB] px-4 py-10">
      <Card className="w-full max-w-md border border-gray-200 shadow-sm">
        <CardHeader className="items-center space-y-3 text-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#4E2A7A]/10">
            <Users className="h-7 w-7 text-[#4E2A7A]" />
          </div>

          <CardTitle className="text-2xl font-bold">
            You're invited!
          </CardTitle>

          <CardDescription className="max-w-sm">
            You've received an invitation to join a group on ChipIn.
            Accept the invitation to become a group member.
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-5">
          {!token ? (
            <div
              role="alert"
              className="flex items-start gap-3 rounded-lg bg-red-50 p-4 text-sm text-red-700"
            >
              <XCircle className="mt-0.5 h-5 w-5 shrink-0" />
              <p>
                This invitation link is missing its token. Please check
                the link or ask the group owner for a new invitation.
              </p>
            </div>
          ) : error ? (
            <div
              role="alert"
              className="flex items-start gap-3 rounded-lg bg-red-50 p-4 text-sm text-red-700"
            >
              <XCircle className="mt-0.5 h-5 w-5 shrink-0" />
              <p>{error}</p>
            </div>
          ) : (
            <div className="flex items-center gap-3 rounded-lg bg-purple-50 p-4 text-sm text-[#4E2A7A]">
              <Link2 className="h-5 w-5 shrink-0" />
              <p>
                Select the button below when you're ready to join the group.
              </p>
            </div>
          )}

          {token && !error && (
            <Button
              onClick={handleAcceptInvitation}
              disabled={accepting}
              className="w-full bg-[#4E2A7A] hover:bg-[#351B55]"
            >
              {accepting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Accepting invitation...
                </>
              ) : (
                <>
                  <CheckCircle2 className="mr-2 h-4 w-4" />
                  Accept Invitation
                </>
              )}
            </Button>
          )}

          {error && token && (
            <Button
              onClick={handleAcceptInvitation}
              disabled={accepting}
              className="w-full bg-[#4E2A7A] hover:bg-[#351B55]"
            >
              {accepting ? "Trying again..." : "Try Again"}
            </Button>
          )}

          <div className="text-center">
            <Link
              to="/groups"
              className="text-sm font-medium text-gray-500 hover:text-[#4E2A7A]"
            >
              Back to Groups
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
