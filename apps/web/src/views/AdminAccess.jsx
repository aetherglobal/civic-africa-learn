"use client";
import React, { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "@/api/client";
import { useAuth } from "@/lib/AuthContext";
import { AdminsOnly } from "@/views/StewardReview";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Page, PageTitle, SearchField, Toolbar } from "@/components/app/kit";
import { initials } from "@/components/app/AppLayout";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Loader2 } from "@/components/icons";
import { toast } from "sonner";

export default function AdminAccess() {
  const { user } = useAuth();
  const qc = useQueryClient();
  const [busy, setBusy] = useState(null);
  const [q, setQ] = useState("");

  const { data: users = [], isLoading } = useQuery({
    queryKey: ["adminUsers"],
    enabled: user?.role === "admin",
    queryFn: api.users.list,
  });

  const crumbs = [{ label: "Steward" }, { label: "Access control" }];
  if (user?.role !== "admin") {
    return (
      <Page crumbs={crumbs}>
        <AdminsOnly />
      </Page>
    );
  }

  const needle = q.trim().toLowerCase();
  const shown = users.filter(
    (u) => !needle || `${u.full_name || ""} ${u.email} ${u.country || ""}`.toLowerCase().includes(needle),
  );
  const fullCount = users.filter((u) => u.role === "admin" || u.access_level === "full").length;

  const setAccess = async (u, level) => {
    setBusy(u.id);
    try {
      await api.users.setAccess(u.id, level);
      toast.success(`${u.full_name || u.email} now has ${level} access`);
      qc.invalidateQueries({ queryKey: ["adminUsers"] });
    } catch (e) {
      toast.error(e.message || "Could not update access");
    } finally {
      setBusy(null);
    }
  };

  const setRole = async (u, role) => {
    const name = u.full_name || u.email;
    const ask =
      role === "admin"
        ? `Make ${name} a steward? They will be able to publish courses, read applications and change anyone's access.`
        : `Remove steward rights from ${name}?`;
    if (!window.confirm(ask)) return;
    setBusy(u.id);
    try {
      await api.users.setRole(u.id, role);
      toast.success(role === "admin" ? `${name} is now a steward` : `${name} is no longer a steward`);
      qc.invalidateQueries({ queryKey: ["adminUsers"] });
    } catch (e) {
      toast.error(e.message || "Could not change role");
    } finally {
      setBusy(null);
    }
  };

  return (
    <Page crumbs={crumbs}>
      <div className="space-y-8">
        <PageTitle
          title="Access control"
          description="Every learner can take general courses, their quizzes and earn certificates. Full access also unlocks country-specific courses and uploads. Stewards review courses and manage access."
          meta={
            !isLoading && (
              <span className="tabular-nums">
                {users.length} learners · {fullCount} full · {users.length - fullCount} basic
              </span>
            )
          }
        />

        <Toolbar className="sm:justify-end">
          <SearchField
            value={q}
            onChange={setQ}
            placeholder="Name, email or country"
            label="Search learners"
          />
        </Toolbar>

        <div className="overflow-hidden rounded-xs border">
          <Table>
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                <TableHead>Learner</TableHead>
                <TableHead className="hidden sm:table-cell">Country</TableHead>
                <TableHead>Access</TableHead>
                <TableHead className="hidden text-right sm:table-cell">
                  <span className="sr-only">Actions</span>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                [0, 1, 2].map((i) => (
                  <TableRow key={i}>
                    <TableCell colSpan={4}>
                      <Skeleton className="h-8 w-full" />
                    </TableCell>
                  </TableRow>
                ))
              ) : shown.length === 0 ? (
                <TableRow className="hover:bg-transparent">
                  <TableCell colSpan={4} className="h-24 text-center text-sm text-muted-foreground">
                    {needle ? "No learners match that search." : "No learners yet."}
                  </TableCell>
                </TableRow>
              ) : (
                shown.map((u) => {
                  const full = u.role === "admin" || u.access_level === "full";
                  // Rendered in its own column from sm up, and under the learner's name on phones.
                  const actions = (
                    <>
                      {u.role !== "admin" && (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => setAccess(u, full ? "basic" : "full")}
                          disabled={busy === u.id}
                        >
                          {full ? "Set to basic" : "Grant full access"}
                        </Button>
                      )}
                      {u.id !== user.id && (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => setRole(u, u.role === "admin" ? "user" : "admin")}
                          disabled={busy === u.id}
                        >
                          {u.role === "admin" ? "Remove steward" : "Make steward"}
                        </Button>
                      )}
                    </>
                  );
                  return (
                    <TableRow key={u.id}>
                      <TableCell className="max-w-72">
                        <div className="flex items-center gap-3">
                          <Avatar className="size-8">
                            <AvatarFallback className="bg-secondary text-xs font-medium text-brand">
                              {initials(u.full_name || u.email)}
                            </AvatarFallback>
                          </Avatar>
                          <div className="min-w-0 leading-tight">
                            <p className="truncate text-sm font-medium">{u.full_name || u.email}</p>
                            <p className="truncate text-xs text-muted-foreground">
                              {u.full_name ? u.email : "No profile yet"}
                            </p>
                          </div>
                        </div>
                        <div className="mt-3 flex flex-wrap gap-2 pl-11 empty:hidden sm:hidden">
                          {actions}
                        </div>
                      </TableCell>
                      <TableCell className="hidden text-sm text-muted-foreground sm:table-cell">
                        {u.country || "—"}
                      </TableCell>
                      <TableCell>
                        <span className="inline-flex items-center gap-1.5 text-sm">
                          <span
                            className={
                              u.role === "admin"
                                ? "size-1.5 rounded-full bg-brand"
                                : full
                                  ? "size-1.5 rounded-full bg-primary"
                                  : "size-1.5 rounded-full border border-subtle"
                            }
                          />
                          {u.role === "admin" ? "Steward" : full ? "Full" : "Basic"}
                        </span>
                      </TableCell>
                      <TableCell className="hidden text-right sm:table-cell">
                        <div className="flex flex-wrap items-center justify-end gap-2">
                          {busy === u.id && <Loader2 className="size-4 animate-spin text-muted-foreground" />}
                          {actions}
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </div>
      </div>
    </Page>
  );
}
