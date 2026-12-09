"use client";
import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { api } from "@/api/client";
import { useAuth } from "@/lib/AuthContext";
import { courseImage } from "@/lib/civic";
import { cn, timeAgo } from "@/lib/utils";
import { AdminsOnly } from "@/views/StewardReview";
import { RatingSummary } from "@/components/app/Rating";
import { EmptyState, Page, PageTitle, PillarTag, Stats } from "@/components/app/kit";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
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
import { Eye, Loader2, MoreHorizontal, PenSquare, Plus, Search, Trash2 } from "@/components/icons";

export const COURSE_STATUS = {
  published: { label: "Published", dot: "bg-brand" },
  pending_review: { label: "In review", dot: "bg-warning" },
  draft: { label: "Draft", dot: "border border-subtle" },
  rejected: { label: "Changes requested", dot: "bg-destructive" },
};

function CourseStatus({ status, className }) {
  const s = COURSE_STATUS[status] || { label: status, dot: "border border-subtle" };
  return (
    <span className={cn("inline-flex shrink-0 items-center gap-1.5 text-sm", className)}>
      <span className={cn("size-1.5 rounded-full", s.dot)} /> {s.label}
    </span>
  );
}

const FILTERS = [["all", "All"], ...Object.entries(COURSE_STATUS).map(([k, v]) => [k, v.label])];

export function DeleteCourseDialog({ course, open, onOpenChange, onDeleted }) {
  const [busy, setBusy] = useState(false);
  const remove = async () => {
    setBusy(true);
    try {
      await api.adminCourses.delete(course.id);
      toast.success(`Deleted “${course.title}”`);
      onOpenChange(false);
      onDeleted?.();
    } catch (e) {
      toast.error(e.message || "Couldn't delete the course");
    } finally {
      setBusy(false);
    }
  };
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Delete this course?</DialogTitle>
          <DialogDescription>
            “{course?.title}” and all of its modules, lessons and quiz will be removed.
            {course?.learner_count > 0 && (
              <>
                {" "}
                {course.learner_count} {course.learner_count === 1 ? "learner loses" : "learners lose"} their
                progress.
              </>
            )}{" "}
            Certificates already issued stay valid. This can’t be undone.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button variant="ghost" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button variant="destructive" onClick={remove} disabled={busy}>
            {busy && <Loader2 className="animate-spin" />} Delete course
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export default function AdminCourses() {
  const { user } = useAuth();
  const router = useRouter();
  const qc = useQueryClient();
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState("all");
  const [deleting, setDeleting] = useState(null);

  const isAdmin = user?.role === "admin";
  const { data: courses = [], isLoading } = useQuery({
    queryKey: ["adminCourses"],
    enabled: isAdmin,
    queryFn: api.adminCourses.list,
  });

  const crumbs = [{ label: "Steward" }, { label: "Courses" }];
  if (!isAdmin)
    return (
      <Page crumbs={crumbs}>
        <AdminsOnly />
      </Page>
    );

  const refresh = () => {
    qc.invalidateQueries({ queryKey: ["adminCourses"] });
    qc.invalidateQueries({ queryKey: ["courses"] });
    qc.invalidateQueries({ queryKey: ["pendingCourses"] });
  };

  const setStatus = async (c, status) => {
    try {
      await api.entities.Course.update(c.id, { status });
      toast.success(status === "published" ? "Course published" : "Moved to drafts");
      refresh();
    } catch (e) {
      toast.error(e.message || "Couldn't change the status");
    }
  };

  const count = (s) => courses.filter((c) => c.status === s).length;
  const needle = q.trim().toLowerCase();
  const shown = courses.filter(
    (c) =>
      (filter === "all" || c.status === filter) &&
      (!needle || `${c.title} ${c.code || ""} ${c.created_by || ""}`.toLowerCase().includes(needle)),
  );
  const learners = courses.reduce((n, c) => n + c.learner_count, 0);

  return (
    <Page
      crumbs={crumbs}
      actions={
        <Button asChild size="sm">
          <Link href="/admin/courses/new">
            <Plus /> New course
          </Link>
        </Button>
      }
    >
      <div className="space-y-6">
        <PageTitle
          title="Courses"
          description="Create, edit and retire every course in the catalogue. Changes to published courses go live as soon as you save."
        />

        <Stats
          items={[
            ["Courses", isLoading ? "–" : courses.length],
            ["Published", isLoading ? "–" : count("published")],
            ["Awaiting review", isLoading ? "–" : count("pending_review")],
            ["Enrolments", isLoading ? "–" : learners.toLocaleString()],
          ]}
        />

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div role="tablist" aria-label="Filter by status" className="flex flex-wrap gap-1">
            {FILTERS.map(([k, label]) => {
              const n = k === "all" ? courses.length : count(k);
              return (
                <button
                  key={k}
                  role="tab"
                  aria-selected={filter === k}
                  onClick={() => setFilter(k)}
                  className={cn(
                    "inline-flex h-8 items-center gap-1.5 rounded-xs border px-3 text-sm transition-colors",
                    filter === k
                      ? "border-foreground bg-foreground text-background"
                      : "text-muted-foreground hover:bg-muted hover:text-foreground",
                  )}
                >
                  {label}
                  <span className="tabular-nums opacity-60">{n}</span>
                </button>
              );
            })}
          </div>
          <div className="relative sm:w-64">
            <Search className="pointer-events-none absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Title, code or author"
              className="pl-8"
              aria-label="Search courses"
            />
          </div>
        </div>

        {!isLoading && courses.length === 0 ? (
          <EmptyState
            title="No courses yet"
            action={
              <Button asChild>
                <Link href="/admin/courses/new">
                  <Plus /> Create the first course
                </Link>
              </Button>
            }
          >
            Courses you create here can be published straight away.
          </EmptyState>
        ) : (
          <div className="overflow-hidden rounded-xs border">
            <Table>
              <TableHeader>
                <TableRow className="hover:bg-transparent">
                  <TableHead>Course</TableHead>
                  <TableHead className="hidden lg:table-cell">Pillar</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="hidden text-right md:table-cell">Lessons</TableHead>
                  <TableHead className="hidden text-right md:table-cell">Learners</TableHead>
                  <TableHead className="hidden lg:table-cell">Rating</TableHead>
                  <TableHead className="hidden xl:table-cell">Updated</TableHead>
                  <TableHead className="w-10">
                    <span className="sr-only">Actions</span>
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading ? (
                  [0, 1, 2, 3].map((i) => (
                    <TableRow key={i}>
                      <TableCell colSpan={8}>
                        <Skeleton className="h-10 w-full" />
                      </TableCell>
                    </TableRow>
                  ))
                ) : shown.length === 0 ? (
                  <TableRow className="hover:bg-transparent">
                    <TableCell colSpan={8} className="h-24 text-center text-sm text-muted-foreground">
                      No courses match.
                    </TableCell>
                  </TableRow>
                ) : (
                  shown.map((c) => (
                    <TableRow
                      key={c.id}
                      className="cursor-pointer"
                      onClick={() => router.push(`/admin/courses/${c.id}`)}
                    >
                      <TableCell className="max-w-[22rem]">
                        <div className="flex items-center gap-3">
                          <img
                            loading="lazy"
                            decoding="async"
                            src={courseImage(c)}
                            alt=""
                            className="h-10 w-16 shrink-0 rounded-xs bg-muted object-cover"
                          />
                          <div className="min-w-0 leading-tight">
                            <Link
                              href={`/admin/courses/${c.id}`}
                              onClick={(e) => e.stopPropagation()}
                              className="block truncate text-sm font-medium hover:underline"
                            >
                              {c.title}
                            </Link>
                            <p className="mt-0.5 truncate text-xs text-muted-foreground">
                              {[c.code, c.language, c.is_starter && "Starter"].filter(Boolean).join(" · ") ||
                                c.created_by}
                            </p>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="hidden lg:table-cell">
                        <PillarTag pillar={c.pillar} />
                      </TableCell>
                      <TableCell>
                        <CourseStatus status={c.status} />
                      </TableCell>
                      <TableCell className="hidden text-right text-sm tabular-nums md:table-cell">
                        {c.lesson_count}
                      </TableCell>
                      <TableCell className="hidden text-right text-sm tabular-nums md:table-cell">
                        {c.learner_count}
                      </TableCell>
                      <TableCell className="hidden lg:table-cell">
                        <RatingSummary course={c} className="text-muted-foreground" />
                      </TableCell>
                      <TableCell className="hidden text-sm text-muted-foreground xl:table-cell">
                        {timeAgo(c.updated_date)}
                      </TableCell>
                      <TableCell onClick={(e) => e.stopPropagation()}>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" aria-label={`Actions for ${c.title}`}>
                              <MoreHorizontal className="size-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end" className="w-48">
                            <DropdownMenuItem asChild>
                              <Link href={`/admin/courses/${c.id}`}>
                                <PenSquare /> Edit
                              </Link>
                            </DropdownMenuItem>
                            <DropdownMenuItem asChild>
                              <Link href={`/steward/preview/${c.id}`}>
                                <Eye /> Preview
                              </Link>
                            </DropdownMenuItem>
                            {c.status === "published" ? (
                              <DropdownMenuItem onSelect={() => setStatus(c, "draft")}>
                                Unpublish
                              </DropdownMenuItem>
                            ) : (
                              <DropdownMenuItem
                                disabled={!c.lesson_count}
                                onSelect={() => setStatus(c, "published")}
                              >
                                Publish
                              </DropdownMenuItem>
                            )}
                            <DropdownMenuSeparator />
                            <DropdownMenuItem
                              className="text-destructive focus:text-destructive"
                              onSelect={() => setDeleting(c)}
                            >
                              <Trash2 /> Delete
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        )}
      </div>

      <DeleteCourseDialog
        course={deleting}
        open={!!deleting}
        onOpenChange={(o) => !o && setDeleting(null)}
        onDeleted={refresh}
      />
    </Page>
  );
}
