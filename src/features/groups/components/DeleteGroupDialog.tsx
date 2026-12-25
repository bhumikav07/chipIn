import { useState } from "react";
import { Loader2, Trash2, AlertTriangle } from "lucide-react";

import { Button } from "@/components/ui/button";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

import { groupService } from "../services/groupService";

interface DeleteGroupDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  groupId: string;
  groupName: string;
  onGroupDeleted: () => void;
}

export default function DeleteGroupDialog({
  open,
  onOpenChange,
  groupId,
  groupName,
  onGroupDeleted,
}: DeleteGroupDialogProps) {
  const [isDeleting, setIsDeleting] = useState(false);
  const [serverError, setServerError] = useState("");

  const handleOpenChange = (nextOpen: boolean) => {
    if (!isDeleting) {
      setServerError("");
      onOpenChange(nextOpen);
    }
  };

  const handleDelete = async () => {
    setServerError("");
    setIsDeleting(true);

    try {
      await groupService.deleteGroup(groupId);

      onOpenChange(false);
      onGroupDeleted();
    } catch (error) {
      console.error("Delete group error:", error);

      setServerError(
        error instanceof Error
          ? error.message
          : "Unable to delete the group. Please try again."
      );
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-[440px]">
        <DialogHeader>
          <div className="mb-2 flex size-11 items-center justify-center rounded-xl bg-red-50 text-red-600">
            <AlertTriangle size={22} />
          </div>

          <DialogTitle className="text-xl font-semibold text-[#241B2E]">
            Delete group?
          </DialogTitle>

          <DialogDescription className="leading-relaxed">
            Are you sure you want to delete{" "}
            <span className="font-semibold text-[#241B2E]">
              {groupName}
            </span>
            ? This action cannot be undone.
          </DialogDescription>
        </DialogHeader>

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
            disabled={isDeleting}
          >
            Cancel
          </Button>

          <Button
            type="button"
            onClick={handleDelete}
            disabled={isDeleting}
            className="bg-red-600 text-white hover:bg-red-700"
          >
            {isDeleting ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <Trash2 className="mr-2 h-4 w-4" />
            )}

            {isDeleting ? "Deleting..." : "Delete group"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
