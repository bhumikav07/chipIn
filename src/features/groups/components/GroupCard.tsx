
import { Link } from "react-router-dom";
import { Users, ArrowUpRight } from "lucide-react";

import {
  Card,
  CardContent,
} from "@/components/ui/card";

import type { GroupListItem } from "../types/group.types";

interface GroupCardProps {
  group: GroupListItem;
}

export default function GroupCard({ group }: GroupCardProps) {
  const formatDate = (date: string) => {
    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return "Date unavailable";
    }

    return new Intl.DateTimeFormat("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    }).format(parsedDate);
  };

  return (
    <Link
      to={`/groups/${group.group_id}`}
      className="block rounded-xl outline-none focus-visible:ring-2 focus-visible:ring-[#4E2A7A]"
    >
      <Card className="h-full transition-all duration-200 hover:-translate-y-1 hover:shadow-md">
        <CardContent className="flex h-full flex-col gap-3 p-4 sm:p-5">
          {/* Icon and role */}
          <div className="flex items-start justify-between gap-3">
            <div className="flex size-12 items-center justify-center rounded-xl bg-[#4E2A7A]/10 text-[#4E2A7A]">
              <Users size={23} />
            </div>

            <div className="flex items-center gap-2">
              <span className="rounded-full bg-[#4E2A7A]/10 px-3 py-1 text-xs font-medium capitalize text-[#4E2A7A]">
                {group.my_role}
              </span>

              <ArrowUpRight
                size={18}
                className="text-muted-foreground"
              />
            </div>
          </div>

          {/* Group information */}
          <div className="min-w-0 flex-1">
            <h2 className="truncate text-lg font-semibold text-[#241B2E]">
              {group.group_name}
            </h2>

            <p className="mt-1 line-clamp-2 min-h-5 text-sm text-muted-foreground">
              {group.group_description || "No description added."}
            </p>
          </div>

          {/* Group metadata */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-t pt-3 text-sm text-muted-foreground">
            <div className="flex items-center gap-2">
              <Users size={17} />

              <span>
                {group.member_count}{" "}
                {group.member_count === 1 ? "member" : "members"}
              </span>
            </div>

            <span>
              Created {formatDate(group.group_created_at)}
            </span>
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}
