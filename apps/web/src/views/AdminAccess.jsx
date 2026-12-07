"use client";
import React, { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "@/api/client";
import { useAuth } from "@/lib/AuthContext";
import { AdminsOnly } from "@/views/StewardReview";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Page, PageTitle } from "@/components/app/kit";
import { initials } from "@/components/app/AppLayout";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Loader2, Search } from "@/components/icons";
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

  return (
    <Page
      crumbs={crumbs}
      actions={
        <div className="relative w-44 sm:w-64">
          <Search className="pointer-events-none absolute left-2 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Name, email or country"
            className="h-7 pl-7 text-sm md:text-sm"
            aria-label="Search learners"
          />
        </div>
      }
    >
      <div className="space-y-6">
        <PageTitle
          title="Access control"
          description="New learners get basic access to every lesson. Full access unlocks quizzes, certificates and country-specific courses."
          meta={
            !isLoading && (
              <span className="tabular-nums">
                {users.length} learners · {fullCount} full · {users.length - fullCount} basic
              </span>
            )
          }
        />

        <div className="overflow-hidden rounded-xl border">
          <Table>
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                <TableHead>Learner</TableHead>
                <TableHead className="hidden sm:table-cell">Country</TableHead>
                <TableHead>Access</TableHead>
                <TableHead className="text-right">
                  <span className="sr-only">Action</span>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                [0, 1, 2].map((i) => (
                  <TableRow key={i}>
                    <TableCell colSpan={4}>
                      <Skeleton className="h-6 w-full" />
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
                  return (
                    <TableRow key={u.id}>
                      <TableCell className="max-w-[18rem]">
                        <div className="flex items-center gap-2.5">
                          <Avatar className="size-7">
                            <AvatarFallback className="bg-secondary text-xs font-medium text-brand">
                              {initials(u.full_name || u.email)}
                            </AvatarFallback>
                          </Avatar>
                          <div className="min-w-0 leading-tight">
                            <p className="truncate text-sm font-medium">{u.full_name || u.email}</p>
                            <p className="truncate text-xs text-muted-foreground">{u.email}</p>
                          </div>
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
                      <TableCell className="text-right">
                        {u.role !== "admin" && (
                          <Button
                            size="sm"
                            variant={full ? "ghost" : "outline"}
                            onClick={() => setAccess(u, full ? "basic" : "full")}
                            disabled={busy === u.id}
                          >
                            {busy === u.id && <Loader2 className="animate-spin" />}{" "}
                            {full ? "Set to basic" : "Grant full access"}
                          </Button>
                        )}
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
