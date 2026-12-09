"use client";
import React, { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { api } from "@/api/client";
import { useAuth } from "@/lib/AuthContext";
import { cn, timeAgo } from "@/lib/utils";
import { AdminsOnly } from "@/views/StewardReview";
import { EmptyState, FilterChip, Page, PageTitle } from "@/components/app/kit";
import { Skeleton } from "@/components/ui/skeleton";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ChevronDown } from "@/components/icons";

// Keep in sync with STATUSES in apps/api/src/fellowship.controller.ts.
const STATUSES = {
  new: { label: "New", dot: "bg-brand" },
  reviewing: { label: "Reviewing", dot: "bg-warning" },
  shortlisted: { label: "Shortlisted", dot: "bg-primary" },
  declined: { label: "Declined", dot: "border border-subtle" },
};

function StatusSelect({ app }) {
  const qc = useQueryClient();
  const set = async (status) => {
    try {
      await api.setFellowshipStatus(app.id, status);
      qc.invalidateQueries({ queryKey: ["fellowshipApplications"] });
    } catch (e) {
      toast.error(e.message || "Couldn't update the status");
    }
  };
  return (
    <Select value={app.status} onValueChange={set}>
      <SelectTrigger className="h-8 w-36 text-sm" aria-label={`Status of ${app.name}'s application`}>
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {Object.entries(STATUSES).map(([key, s]) => (
          <SelectItem key={key} value={key}>
            <span className="inline-flex items-center gap-1.5">
              <span className={cn("size-1.5 rounded-full", s.dot)} /> {s.label}
            </span>
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

export default function AdminFellowship() {
  const { user } = useAuth();
  const [open, setOpen] = useState(null);
  const [filter, setFilter] = useState("all");
  const { data: apps = [], isLoading } = useQuery({
    queryKey: ["fellowshipApplications"],
    enabled: user?.role === "admin",
    queryFn: async () =>
      (await api.entities.FellowshipApplication.filter({}, { sort: "-created_date", limit: 500 })).items,
  });

  const crumbs = [{ label: "Steward" }, { label: "Fellowship applications" }];
  if (user?.role !== "admin") {
    return (
      <Page crumbs={crumbs}>
        <AdminsOnly />
      </Page>
    );
  }

  const count = (key) => apps.filter((a) => a.status === key).length;
  const shown = filter === "all" ? apps : apps.filter((a) => a.status === filter);

  return (
    <Page crumbs={crumbs} width="narrow">
      <div className="space-y-8">
        <PageTitle
          title="Fellowship applications"
          description="Sent from the public /fellowship page. Applying is separate from enrolling in courses. Each new application is also emailed to the team."
          meta={!isLoading && <span className="tabular-nums">{apps.length} received</span>}
        />
        <div role="radiogroup" aria-label="Filter by status" className="flex flex-wrap gap-2">
          {[
            ["all", "All", apps.length],
            ...Object.entries(STATUSES).map(([k, v]) => [k, v.label, count(k)]),
          ].map(([k, label, n]) => (
            <FilterChip
              key={k}
              role="radio"
              aria-checked={filter === k}
              on={filter === k}
              count={n}
              onClick={() => setFilter(k)}
            >
              {label}
            </FilterChip>
          ))}
        </div>
        {isLoading ? (
          <Skeleton className="h-40 w-full" />
        ) : shown.length === 0 ? (
          <EmptyState title={apps.length ? "None with this status" : "No applications yet"} />
        ) : (
          <ul className="divide-y overflow-hidden rounded-xs border">
            {shown.map((a) => (
              <li key={a.id}>
                <div className="flex items-center gap-3 px-4 py-3">
                  <button
                    type="button"
                    onClick={() => setOpen(open === a.id ? null : a.id)}
                    aria-expanded={open === a.id}
                    className="flex min-w-0 flex-1 items-center gap-2 text-left"
                  >
                    <ChevronDown
                      className={cn(
                        "size-4 shrink-0 text-muted-foreground transition-transform",
                        open !== a.id && "-rotate-90",
                      )}
                    />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-medium">{a.name}</span>
                      <span className="block truncate text-xs text-muted-foreground">
                        {[a.country, a.organisation, timeAgo(a.created_date)].filter(Boolean).join(" · ")}
                      </span>
                    </span>
                  </button>
                  <StatusSelect app={a} />
                </div>
                {open === a.id && (
                  <div className="space-y-2 pb-4 pl-11 pr-4 text-sm">
                    <a href={`mailto:${a.email}`} className="text-brand underline underline-offset-2">
                      {a.email}
                    </a>
                    <p className="whitespace-pre-wrap break-words leading-relaxed">{a.motivation}</p>
                  </div>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>
    </Page>
  );
}
