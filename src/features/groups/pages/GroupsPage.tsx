
import { useEffect, useMemo, useState } from "react";
import { Search, FolderOpen, RefreshCw, Plus } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
} from "@/components/ui/card";

import CreateGroupDialog from "../components/CreateGroupDialog";
import GroupCard from "../components/GroupCard";
import { groupService } from "../services/groupService";
import type { GroupListItem } from "../types/group.types";

function GroupsPage() {
  const [groups, setGroups] = useState<GroupListItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [createDialogOpen, setCreateDialogOpen] = useState(false);

  const fetchGroups = async () => {
    setLoading(true);
    setError(null);

    try {
      const data = await groupService.getMyGroups();
      setGroups(data);
    } catch (error) {
      console.error("Failed to fetch groups:", error);
      setError("Unable to load your groups. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void fetchGroups();
  }, []);

  const filteredGroups = useMemo(() => {
    const search = searchTerm.trim().toLowerCase();

    if (!search) return groups;

    return groups.filter((group) =>
      group.group_name.toLowerCase().includes(search)
    );
  }, [groups, searchTerm]);

  return (
    <div className="mx-auto w-full max-w-7xl space-y-8 p-4 sm:p-6 lg:p-8">
      {/* Page heading */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-col gap-2">
          <h1 className="text-2xl font-semibold tracking-tight text-[#241B2E] sm:text-3xl">
            My Groups
          </h1>

          <p className="text-sm text-muted-foreground sm:text-base">
            Keep track of shared expenses with the people who matter.
          </p>
        </div>

        <Button
          onClick={() => setCreateDialogOpen(true)}
          className="w-full bg-[#4E2A7A] text-white hover:bg-[#3D2160] sm:w-auto"
        >
          <Plus size={18} />
          Create group
        </Button>
      </div>

      {/* Search */}
      <div className="relative w-full max-w-md">
        <Search
          size={18}
          className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
        />

        <input
          type="search"
          value={searchTerm}
          onChange={(event) => setSearchTerm(event.target.value)}
          placeholder="Search your groups..."
          aria-label="Search groups"
          className="h-11 w-full rounded-lg border border-input bg-white pl-10 pr-4 text-sm outline-none transition focus:border-[#4E2A7A] focus:ring-2 focus:ring-[#4E2A7A]/15"
        />
      </div>

      {/* Loading state */}
      {loading && (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {[1, 2, 3].map((item) => (
            <div
              key={item}
              className="h-40 animate-pulse rounded-xl border bg-white"
            />
          ))}
        </div>
      )}

      {/* Error state */}
      {!loading && error && (
        <Card className="border-red-200">
          <CardContent className="flex flex-col items-center gap-3 py-10 text-center">
            <p className="text-sm text-red-600">{error}</p>

            <Button
              onClick={() => void fetchGroups()}
              className="bg-[#4E2A7A] text-white hover:bg-[#3D2160]"
            >
              <RefreshCw size={15} />
              Try again
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Empty state */}
      {!loading && !error && groups.length === 0 && (
        <Card>
          <CardContent className="flex flex-col items-center px-6 py-16 text-center">
            <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-[#4E2A7A]/10">
              <FolderOpen size={30} className="text-[#4E2A7A]" />
            </div>

            <h2 className="text-lg font-semibold text-[#241B2E]">
              No groups yet
            </h2>

            <p className="mt-2 max-w-sm text-sm leading-6 text-muted-foreground">
              Your shared expense groups will appear here. Create a group to
              start splitting expenses with friends and family.
            </p>

            <Button
              onClick={() => setCreateDialogOpen(true)}
              className="mt-5 bg-[#4E2A7A] text-white hover:bg-[#3D2160]"
            >
              <Plus size={18} />
              Create your first group
            </Button>
          </CardContent>
        </Card>
      )}

      {/* No search results */}
      {!loading &&
        !error &&
        groups.length > 0 &&
        filteredGroups.length === 0 && (
          <div className="py-12 text-center">
            <Search
              className="mx-auto mb-3 text-muted-foreground"
              size={28}
            />
            <p className="font-medium text-[#241B2E]">
              No groups found
            </p>
            <p className="mt-1 text-sm text-muted-foreground">
              Try searching with a different group name.
            </p>
          </div>
        )}

      {/* Group cards */}
      {!loading && !error && filteredGroups.length > 0 && (
        <>
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-medium text-muted-foreground">
              Your groups
            </h2>

            <span className="text-sm text-muted-foreground">
              {filteredGroups.length}{" "}
              {filteredGroups.length === 1 ? "group" : "groups"}
            </span>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {filteredGroups.map((group) => (
              <GroupCard key={group.group_id} group={group} />
            ))}
          </div>
        </>
      )}

      <CreateGroupDialog
        open={createDialogOpen}
        onOpenChange={setCreateDialogOpen}
        onGroupCreated={fetchGroups}
      />
    </div>
  );
}

export default GroupsPage;
