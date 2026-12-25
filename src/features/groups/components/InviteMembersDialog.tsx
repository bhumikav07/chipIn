import { useState } from "react";
import { z } from "zod";
import { Check, Copy, Link2, Loader2, Mail } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

import { groupService } from "../services/groupService";
import type { InvitationType } from "../types/invitation.types";

interface InviteMembersDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  groupId: string;
  onInvitationCreated?: () => Promise<void>;
}

const emailSchema = z.string().trim().email("Enter a valid email address.");

export default function InviteMembersDialog({
  open,
  onOpenChange,
  groupId,
  onInvitationCreated,
}: InviteMembersDialogProps) {
  const [invitationType, setInvitationType] =
    useState<InvitationType>("email");
  const [email, setEmail] = useState("");
  const [validityDays, setValidityDays] = useState("7");

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isCopying, setIsCopying] = useState(false);
  const [serverError, setServerError] = useState("");
  const [invitationLink, setInvitationLink] = useState("");
  const [copied, setCopied] = useState(false);

  const resetForm = () => {
    setInvitationType("email");
    setEmail("");
    setValidityDays("7");
    setServerError("");
    setInvitationLink("");
    setCopied(false);
  };

  const handleOpenChange = (nextOpen: boolean) => {
    if (isSubmitting || isCopying) return;

    onOpenChange(nextOpen);

    if (!nextOpen) {
      resetForm();
    }
  };

  const handleCreateInvitation = async (
    event: React.FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    setServerError("");
    setInvitationLink("");
    setCopied(false);

    if (invitationType === "email") {
      const result = emailSchema.safeParse(email);

      if (!result.success) {
        setServerError(result.error.issues[0]?.message ?? "Invalid email.");
        return;
      }
    }

    setIsSubmitting(true);

    try {
      const invitation = await groupService.createInvitation({
        groupId,
        type: invitationType,
        email: invitationType === "email" ? email.trim().toLowerCase() : undefined,
        validityDays: Number(validityDays),
      });

      const link = new URL(
        "/invitations/accept",
        window.location.origin
      );

      link.searchParams.set("token", invitation.invitation_token);

      setInvitationLink(link.toString());

      await onInvitationCreated?.();
    } catch (error) {
      console.error("Create invitation error:", error);

      setServerError(
        error instanceof Error
          ? error.message
          : "Unable to create the invitation. Please try again."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCopyLink = async () => {
    if (!invitationLink) return;

    setIsCopying(true);

    try {
      await navigator.clipboard.writeText(invitationLink);
      setCopied(true);
    } catch (error) {
      console.error("Copy invitation link error:", error);
      setServerError("Unable to copy the link. Please copy it manually.");
    } finally {
      setIsCopying(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle className="text-xl font-semibold text-[#241B2E]">
            Invite members
          </DialogTitle>

          <DialogDescription>
            Invite people to join this group and share expenses together.
          </DialogDescription>
        </DialogHeader>

        {!invitationLink ? (
          <form onSubmit={handleCreateInvitation} className="space-y-5">
            {/* Invitation type */}
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => {
                  setInvitationType("email");
                  setServerError("");
                }}
                disabled={isSubmitting}
                className={`flex items-center justify-center gap-2 rounded-lg border px-3 py-3 text-sm font-medium transition ${
                  invitationType === "email"
                    ? "border-[#4E2A7A] bg-[#4E2A7A]/5 text-[#4E2A7A]"
                    : "border-border text-muted-foreground hover:bg-muted"
                }`}
              >
                <Mail size={17} />
                Email invitation
              </button>

              <button
                type="button"
                onClick={() => {
                  setInvitationType("link");
                  setServerError("");
                }}
                disabled={isSubmitting}
                className={`flex items-center justify-center gap-2 rounded-lg border px-3 py-3 text-sm font-medium transition ${
                  invitationType === "link"
                    ? "border-[#4E2A7A] bg-[#4E2A7A]/5 text-[#4E2A7A]"
                    : "border-border text-muted-foreground hover:bg-muted"
                }`}
              >
                <Link2 size={17} />
                Invite link
              </button>
            </div>

            {/* Email */}
            {invitationType === "email" && (
              <div className="space-y-2">
                <label htmlFor="invite-email" className="text-sm font-medium">
                  Email address
                </label>

                <Input
                  id="invite-email"
                  type="email"
                  value={email}
                  onChange={(event) => {
                    setEmail(event.target.value);
                    setServerError("");
                  }}
                  placeholder="name@example.com"
                  disabled={isSubmitting}
                  required
                />

                <p className="text-xs text-muted-foreground">
                  Only an account with this verified email address can accept
                  this invitation.
                </p>
              </div>
            )}

            {/* Expiry */}
            <div className="space-y-2">
              <label htmlFor="invite-validity" className="text-sm font-medium">
                Invitation validity
              </label>

              <select
                id="invite-validity"
                value={validityDays}
                onChange={(event) => setValidityDays(event.target.value)}
                disabled={isSubmitting}
                className="flex h-10 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm outline-none focus-visible:border-[#4E2A7A] focus-visible:ring-2 focus-visible:ring-[#4E2A7A]/15 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <option value="1">1 day</option>
                <option value="3">3 days</option>
                <option value="7">7 days</option>
                <option value="14">14 days</option>
                <option value="30">30 days</option>
              </select>
            </div>

            {serverError && (
              <p
                role="alert"
                className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600"
              >
                {serverError}
              </p>
            )}

            <DialogFooter className="gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => handleOpenChange(false)}
                disabled={isSubmitting}
              >
                Cancel
              </Button>

              <Button
                type="submit"
                disabled={isSubmitting}
                className="bg-[#4E2A7A] text-white hover:bg-[#3D2160]"
              >
                {isSubmitting && (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                )}
                {isSubmitting ? "Creating..." : "Create invitation"}
              </Button>
            </DialogFooter>
          </form>
        ) : (
          <div className="space-y-5">
            <div className="rounded-lg border border-[#4E2A7A]/20 bg-[#4E2A7A]/5 p-4">
              <div className="flex items-center gap-2 text-sm font-semibold text-[#4E2A7A]">
                <Check size={18} />
                Invitation created
              </div>

              <p className="mt-2 text-sm text-muted-foreground">
                {invitationType === "email"
                  ? "Share this link with the invited person. They must sign in using the verified email address specified."
                  : "Share this link with anyone you want to invite. They must sign in to accept it."}
              </p>
            </div>

            <div className="space-y-2">
              <label htmlFor="generated-invite-link" className="text-sm font-medium">
                Invitation link
              </label>

              <div className="flex gap-2">
                <Input
                  id="generated-invite-link"
                  value={invitationLink}
                  readOnly
                  className="min-w-0"
                />

                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  onClick={handleCopyLink}
                  disabled={isCopying}
                  aria-label="Copy invitation link"
                  title="Copy invitation link"
                >
                  {isCopying ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : copied ? (
                    <Check className="h-4 w-4 text-green-600" />
                  ) : (
                    <Copy className="h-4 w-4" />
                  )}
                </Button>
              </div>

              {copied && (
                <p className="text-xs text-green-600">
                  Link copied to clipboard.
                </p>
              )}
            </div>

            <p className="text-xs text-muted-foreground">
              This link contains a private invitation token. Anyone who obtains
              a link invitation can use it while it remains valid. Do not post
              it publicly.
            </p>

            <DialogFooter>
              <Button
                type="button"
                onClick={() => handleOpenChange(false)}
                className="bg-[#4E2A7A] text-white hover:bg-[#3D2160]"
              >
                Done
              </Button>
            </DialogFooter>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
