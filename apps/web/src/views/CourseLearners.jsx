"use client";
import React, { useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { api } from "@/api/client";
import { timeAgo } from "@/lib/utils";
import { initials } from "@/components/app/AppLayout";
import { Meter, Notice, Page, PageTitle, SearchField, Stats, Toolbar } from "@/components/app/kit";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Award, Loader2, MessageCircle, MoreHorizontal, Plus, UserMinus } from "@/components/icons";

function RemoveDialog({ courseId, learner, onOpenChange }) {
  const qc = useQueryClient();
  const [busy, setBusy] = useState(false);
  const remove = async () => {
    setBusy(true);
    try {
      await api.learners.remove(courseId, learner.id);
      toast.success(`Unenrolled ${learner.full_name || learner.email}`);
      qc.invalidateQueries({ queryKey: ["learners", courseId] });
      onOpenChange(false);
    } catch (e) {
      toast.error(e.message || "Couldn't unenrol them");
    } finally {
      setBusy(false);
    }
  };
  return (
    <Dialog open={!!learner} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Unenrol this learner?</DialogTitle>
          <DialogDescription>
            {learner?.full_name || learner?.email} loses their progress in this course and access to its
            discussion. A certificate they already earned stays valid. They can enrol again later.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button variant="ghost" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button variant="destructive" onClick={remove} disabled={busy}>
            {busy && <Loader2 className="animate-spin" />} Unenrol
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function AddLearner({ courseId }) {
  const qc = useQueryClient();
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const add = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      const { added } = await api.learners.add(courseId, email.trim());
      toast.success(added ? `Enrolled ${email.trim()}` : `${email.trim()} is already enrolled`);
      setEmail("");
      qc.invalidateQueries({ queryKey: ["learners", courseId] });
    } catch (err) {
      toast.error(err.message || "Couldn't enrol them");
    } finally {
      setBusy(false);
    }
  };
  return (
    <form onSubmit={add} className="flex w-full gap-2 sm:w-auto">
      <Input
        type="email"
        required
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder="learner@example.com"
        aria-label="Email of the learner to enrol"
        className="sm:w-60"
      />
      <Button type="submit" disabled={busy} className="shrink-0">
        {busy ? <Loader2 className="animate-spin" /> : <Plus />} Enrol
      </Button>
    </form>
  );
}

// Staff view of one course: who is enrolled, how far they've got, and who may use the discussion.
export default function CourseLearners() {
  const { id } = useParams();
  const qc = useQueryClient();
  const [q, setQ] = useState("");
  const [removing, setRemoving] = useState(null);

  const { data, isLoading, error } = useQuery({
    queryKey: ["learners", id],
    queryFn: () => api.learners.list(id),
    retry: false,
  });

  const crumbs = [
    { label: "Courses", href: "/courses" },
    { label: data?.course.title || "Course", href: `/courses/${id}` },
    { label: "Learners" },
  ];

  if (error) {
    return (
      <Page crumbs={crumbs}>
        <Notice
          title={error.status === 403 ? "Moderators only" : "Learners couldn't load"}
          action={
            <Button asChild>
              <Link href={`/courses/${id}`}>Back to course</Link>
            </Button>
          }
        >
          {error.message}
        </Notice>
      </Page>
    );
  }

  const learners = data?.learners || [];
  const total = data?.lesson_count || 0;
  const needle = q.trim().toLowerCase();
  const shown = learners.filter(
    (l) =>
      !needle || `${l.full_name || ""} ${l.email || ""} ${l.country || ""}`.toLowerCase().includes(needle),
  );

  const setBlocked = async (l, blocked) => {
    try {
      await api.learners.setBlocked(id, l.id, blocked);
      toast.success(
        blocked
          ? `${l.full_name || l.email} can no longer see the discussion`
          : `${l.full_name || l.email} can use the discussion again`,
      );
      qc.invalidateQueries({ queryKey: ["learners", id] });
    } catch (e) {
      toast.error(e.message || "Couldn't update their access");
    }
  };

  return (
    <Page crumbs={crumbs}>
      <div className="space-y-8">
        <PageTitle
          title="Learners"
          description="Everyone enrolled in this course, their progress, and who can take part in its discussion."
          actions={
            <>
              <AddLearner courseId={id} />
              <Button asChild variant="outline">
                <Link href={`/courses/${id}/discussion`}>
                  <MessageCircle /> Discussion
                  {data?.open_reports > 0 && <Badge variant="destructive">{data.open_reports}</Badge>}
                </Link>
              </Button>
            </>
          }
        />

        <Stats
          items={[
            ["Enrolled", isLoading ? "–" : learners.length],
            [
              "Finished course",
              isLoading ? "–" : learners.filter((l) => total && l.completed >= total).length,
            ],
            ["Certificates", isLoading ? "–" : learners.filter((l) => l.certificate_id).length],
            ["Open reports", isLoading ? "–" : data.open_reports],
          ]}
        />

        <div className="space-y-4">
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
                  <TableHead className="w-24 sm:w-40">Progress</TableHead>
                  <TableHead className="hidden md:table-cell">Best quiz</TableHead>
                  <TableHead className="hidden lg:table-cell">Last active</TableHead>
                  <TableHead className="hidden sm:table-cell">Discussion</TableHead>
                  <TableHead className="text-right">
                    <span className="sr-only">Actions</span>
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading ? (
                  [0, 1, 2].map((i) => (
                    <TableRow key={i}>
                      <TableCell colSpan={6}>
                        <Skeleton className="h-6 w-full" />
                      </TableCell>
                    </TableRow>
                  ))
                ) : shown.length === 0 ? (
                  <TableRow className="hover:bg-transparent">
                    <TableCell colSpan={6} className="h-24 text-center text-sm text-muted-foreground">
                      {needle ? "No learners match that search." : "No one has enrolled yet."}
                    </TableCell>
                  </TableRow>
                ) : (
                  shown.map((l) => {
                    const done = Math.min(l.completed, total);
                    return (
                      <TableRow key={l.id}>
                        <TableCell className="max-w-36 sm:max-w-64">
                          <div className="flex items-center gap-3">
                            <Avatar className="size-8">
                              <AvatarFallback className="bg-secondary text-xs font-medium text-brand">
                                {initials(l.full_name || l.email)}
                              </AvatarFallback>
                            </Avatar>
                            <div className="min-w-0 leading-tight">
                              <p className="truncate text-sm font-medium">{l.full_name || l.email}</p>
                              <p className="truncate text-xs text-muted-foreground">
                                {[l.full_name && l.email, l.country || (!l.full_name && "No profile yet")]
                                  .filter(Boolean)
                                  .join(" · ")}
                              </p>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="space-y-1">
                            <span className="text-xs tabular-nums text-muted-foreground">
                              {done}/{total} lessons
                            </span>
                            <Meter
                              done={done}
                              total={total}
                              label={`${l.full_name || "Learner"}'s progress`}
                            />
                          </div>
                        </TableCell>
                        <TableCell className="hidden text-sm tabular-nums md:table-cell">
                          <span className="inline-flex items-center gap-1.5">
                            {l.best_score == null ? "—" : `${l.best_score}%`}
                            {l.certificate_id && (
                              <Award className="size-4 text-brand" aria-label="Certified" />
                            )}
                          </span>
                        </TableCell>
                        <TableCell className="hidden text-sm text-muted-foreground lg:table-cell">
                          {timeAgo(l.last_active)}
                        </TableCell>
                        <TableCell className="hidden text-sm sm:table-cell">
                          {l.discussion_blocked ? (
                            <Badge variant="destructive">Removed</Badge>
                          ) : (
                            <span className="text-muted-foreground">Can post</span>
                          )}
                        </TableCell>
                        <TableCell className="text-right">
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="icon-sm" aria-label="Learner actions">
                                <MoreHorizontal className="size-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end" className="w-56">
                              <DropdownMenuItem onSelect={() => setBlocked(l, !l.discussion_blocked)}>
                                <MessageCircle />
                                {l.discussion_blocked ? "Let back into discussion" : "Remove from discussion"}
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                className="text-destructive focus:text-destructive"
                                onSelect={() => setRemoving(l)}
                              >
                                <UserMinus /> Unenrol
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </TableCell>
                      </TableRow>
                    );
                  })
                )}
              </TableBody>
            </Table>
          </div>
        </div>
      </div>
      <RemoveDialog courseId={id} learner={removing} onOpenChange={(open) => !open && setRemoving(null)} />
    </Page>
  );
}
