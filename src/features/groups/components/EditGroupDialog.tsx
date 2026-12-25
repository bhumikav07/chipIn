import { useEffect, useState } from "react";
import { z } from "zod";
import { Loader2 } from "lucide-react";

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
import type { UpdateGroupInput } from "../types/group.types";

const editGroupSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Group name must contain at least 2 characters.")
    .max(80, "Group name cannot exceed 80 characters."),
  description: z
    .string()
    .trim()
    .max(500, "Description cannot exceed 500 characters."),
});

interface EditGroupDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  groupId: string;
  currentName: string;
  currentDescription: string | null;
  onGroupUpdated: () => Promise<void>;
}

export default function EditGroupDialog({
  open,
  onOpenChange,
  groupId,
  currentName,
  currentDescription,
  onGroupUpdated,
}: EditGroupDialogProps) {
  const [name, setName] = useState(currentName);
  const [description, setDescription] = useState(
    currentDescription ?? ""
  );
  const [nameError, setNameError] = useState("");
  const [descriptionError, setDescriptionError] = useState("");
  const [serverError, setServerError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (open) {
      setName(currentName);
      setDescription(currentDescription ?? "");
      setNameError("");
      setDescriptionError("");
      setServerError("");
    }
  }, [open, currentName, currentDescription]);

  const handleOpenChange = (nextOpen: boolean) => {
    if (!isSubmitting) {
      onOpenChange(nextOpen);
    }
  };

  const handleSubmit = async (
    event: React.FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    setNameError("");
    setDescriptionError("");
    setServerError("");

    const result = editGroupSchema.safeParse({
      name,
      description,
    });

    if (!result.success) {
      for (const issue of result.error.issues) {
        if (issue.path[0] === "name") {
          setNameError(issue.message);
        }

        if (issue.path[0] === "description") {
          setDescriptionError(issue.message);
        }
      }

      return;
    }

    setIsSubmitting(true);

    try {
      const input: UpdateGroupInput = {
        groupId,
        name: result.data.name,
        description: result.data.description || null,
      };

      await groupService.updateGroup(input);
      await onGroupUpdated();

      onOpenChange(false);
    } catch (error) {
      console.error("Update group error:", error);

      setServerError(
        error instanceof Error
          ? error.message
          : "Unable to update the group. Please try again."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-[480px]">
        <DialogHeader>
          <DialogTitle className="text-xl font-semibold text-[#241B2E]">
            Edit group
          </DialogTitle>

          <DialogDescription>
            Update your group name and description.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="space-y-2">
            <label htmlFor="edit-group-name" className="text-sm font-medium">
              Group name <span className="text-red-500">*</span>
            </label>

            <Input
              id="edit-group-name"
              value={name}
              onChange={(event) => {
                setName(event.target.value);
                setNameError("");
                setServerError("");
              }}
              placeholder="e.g. Goa Trip, Flat Expenses"
              maxLength={80}
              disabled={isSubmitting}
              aria-invalid={!!nameError}
              aria-describedby={
                nameError ? "edit-group-name-error" : undefined
              }
              autoFocus
            />

            {nameError && (
              <p id="edit-group-name-error" className="text-sm text-red-600">
                {nameError}
              </p>
            )}

            <p className="text-xs text-muted-foreground">
              Choose a name between 2 and 80 characters.
            </p>
          </div>

          <div className="space-y-2">
            <label
              htmlFor="edit-group-description"
              className="text-sm font-medium"
            >
              Description{" "}
              <span className="text-muted-foreground">(Optional)</span>
            </label>

            <textarea
              id="edit-group-description"
              value={description}
              onChange={(event) => {
                setDescription(event.target.value);
                setDescriptionError("");
                setServerError("");
              }}
              placeholder="What is this group for?"
              rows={3}
              maxLength={500}
              disabled={isSubmitting}
              aria-invalid={!!descriptionError}
              aria-describedby={
                descriptionError
                  ? "edit-group-description-error"
                  : undefined
              }
              className="flex w-full rounded-lg border border-input bg-transparent px-3 py-2 text-sm outline-none transition placeholder:text-muted-foreground focus-visible:border-[#4E2A7A] focus-visible:ring-2 focus-visible:ring-[#4E2A7A]/15 disabled:cursor-not-allowed disabled:opacity-50"
            />

            <div className="flex justify-between gap-3">
              {descriptionError ? (
                <p
                  id="edit-group-description-error"
                  className="text-sm text-red-600"
                >
                  {descriptionError}
                </p>
              ) : (
                <span />
              )}

              <span className="text-xs text-muted-foreground">
                {description.length}/500
              </span>
            </div>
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
              {isSubmitting ? "Saving..." : "Save changes"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
