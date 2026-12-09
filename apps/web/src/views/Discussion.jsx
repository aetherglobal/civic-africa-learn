"use client";
import React, { useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { api } from "@/api/client";
import { useAuth } from "@/lib/AuthContext";
import { cn, timeAgo } from "@/lib/utils";
import { initials } from "@/components/app/AppLayout";
import { EmptyState, Notice, Page, PageTitle } from "@/components/app/kit";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Eye,
  EyeOff,
  Flag,
  Loader2,
  MessageCircle,
  PenSquare,
  Reply,
  Trash2,
  Users,
} from "@/components/icons";

function Composer({ courseId, parentId, placeholder, autoFocus, onDone }) {
  const qc = useQueryClient();
  const [body, setBody] = useState("");
  const [busy, setBusy] = useState(false);
  const submit = async (e) => {
    e.preventDefault();
    if (!body.trim()) return;
    setBusy(true);
    try {
      await api.discussion.post(courseId, body, parentId);
      setBody("");
      qc.invalidateQueries({ queryKey: ["discussion", courseId] });
      onDone?.();
    } catch (err) {
      toast.error(err.message || "Couldn't post that");
    } finally {
      setBusy(false);
    }
  };
  return (
    <form onSubmit={submit} className="space-y-2">
      <Textarea
        value={body}
        onChange={(e) => setBody(e.target.value)}
        placeholder={placeholder}
        maxLength={5000}
        rows={parentId ? 2 : 3}
        autoFocus={autoFocus}
        aria-label={parentId ? "Your reply" : "New post"}
      />
      <div className="flex justify-end gap-2">
        {onDone && (
          <Button type="button" variant="ghost" size="sm" onClick={onDone}>
            Cancel
          </Button>
        )}
        <Button type="submit" size="sm" disabled={busy || !body.trim()}>
          {busy && <Loader2 className="animate-spin" />} {parentId ? "Reply" : "Post"}
        </Button>
      </div>
    </form>
  );
}

function ReportDialog({ post, onOpenChange }) {
  const [reason, setReason] = useState("");
  const [busy, setBusy] = useState(false);
  const submit = async () => {
    setBusy(true);
    try {
      await api.discussion.report(post.id, reason);
      toast.success("Reported. A moderator will take a look.");
      onOpenChange(false);
    } catch (e) {
      toast.error(e.message || "Couldn't send the report");
    } finally {
      setBusy(false);
    }
  };
  return (
    <Dialog open={!!post} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Report this post?</DialogTitle>
          <DialogDescription>
            The course moderator will see your report and can hide the post. The author isn&rsquo;t told who
            reported it.
          </DialogDescription>
        </DialogHeader>
        <Textarea
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          placeholder="What's wrong with it? (optional)"
          maxLength={1000}
          rows={3}
          aria-label="Reason"
        />
        <DialogFooter>
          <Button variant="ghost" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button onClick={submit} disabled={busy}>
            {busy && <Loader2 className="animate-spin" />} Send report
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function DeleteDialog({ post, courseId, onOpenChange }) {
  const qc = useQueryClient();
  const [busy, setBusy] = useState(false);
  const remove = async () => {
    setBusy(true);
    try {
      await api.discussion.remove(post.id);
      toast.success("Post deleted");
      qc.invalidateQueries({ queryKey: ["discussion", courseId] });
      qc.invalidateQueries({ queryKey: ["openReports"] });
      onOpenChange(false);
    } catch (e) {
      toast.error(e.message || "Couldn't delete the post");
    } finally {
      setBusy(false);
    }
  };
  return (
    <Dialog open={!!post} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Delete this post?</DialogTitle>
          <DialogDescription>
            {post?.parent_id
              ? "The reply is removed for everyone."
              : "The post and every reply to it are removed for everyone."}{" "}
            This can&rsquo;t be undone.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button variant="ghost" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button variant="destructive" onClick={remove} disabled={busy}>
            {busy && <Loader2 className="animate-spin" />} Delete
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function EditForm({ post, courseId, onDone }) {
  const qc = useQueryClient();
  const [body, setBody] = useState(post.body);
  const [busy, setBusy] = useState(false);
  const save = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      await api.discussion.edit(post.id, body);
      qc.invalidateQueries({ queryKey: ["discussion", courseId] });
      onDone();
    } catch (err) {
      toast.error(err.message || "Couldn't save your changes");
    } finally {
      setBusy(false);
    }
  };
  return (
    <form onSubmit={save} className="mt-1 space-y-2">
      <Textarea
        value={body}
        onChange={(e) => setBody(e.target.value)}
        maxLength={5000}
        rows={3}
        autoFocus
        aria-label="Edit your post"
        onKeyDown={(e) => e.key === "Escape" && onDone()}
      />
      <div className="flex justify-end gap-2">
        <Button type="button" variant="ghost" size="sm" onClick={onDone}>
          Cancel
        </Button>
        <Button type="submit" size="sm" disabled={busy || !body.trim() || body.trim() === post.body}>
          {busy && <Loader2 className="animate-spin" />} Save
        </Button>
      </div>
    </form>
  );
}

function Post({ post, courseId, moderator, mine, onReply, onReport, onDelete }) {
  const qc = useQueryClient();
  const [busy, setBusy] = useState(false);
  const [editing, setEditing] = useState(false);
  const setHidden = async (hidden) => {
    setBusy(true);
    try {
      await api.discussion.setHidden(post.id, hidden);
      qc.invalidateQueries({ queryKey: ["discussion", courseId] });
      qc.invalidateQueries({ queryKey: ["openReports"] });
    } catch (e) {
      toast.error(e.message || "Couldn't update the post");
    } finally {
      setBusy(false);
    }
  };
  const action = "text-muted-foreground";
  return (
    <article className="flex gap-3">
      <Avatar className="size-8">
        <AvatarFallback className="bg-secondary text-xs font-medium text-brand">
          {initials(post.author_name)}
        </AvatarFallback>
      </Avatar>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm">
          <span className="font-medium">{post.author_name || "Learner"}</span>
          <time dateTime={post.created_date} className="text-xs text-muted-foreground">
            {timeAgo(post.created_date)}
            {post.edited_date && " · edited"}
          </time>
          {post.hidden && (
            <Badge variant="soft">
              <EyeOff /> Hidden
            </Badge>
          )}
          {post.open_reports > 0 && (
            <Badge variant="destructive">
              <Flag /> {post.open_reports} {post.open_reports === 1 ? "report" : "reports"}
            </Badge>
          )}
        </div>
        {editing ? (
          <EditForm post={post} courseId={courseId} onDone={() => setEditing(false)} />
        ) : (
          <p
            className={cn(
              "mt-1 whitespace-pre-wrap break-words text-sm leading-relaxed",
              post.hidden && "text-muted-foreground",
            )}
          >
            {post.body}
          </p>
        )}
        <div className={cn("-ml-2 mt-1 flex flex-wrap items-center", editing && "hidden")}>
          {onReply && (
            <Button variant="ghost" size="xs" className={action} onClick={onReply}>
              <Reply /> Reply
            </Button>
          )}
          {!mine && !moderator && (
            <Button variant="ghost" size="xs" className={action} onClick={() => onReport(post)}>
              <Flag /> Report
            </Button>
          )}
          {moderator && (
            <Button
              variant="ghost"
              size="xs"
              className={action}
              onClick={() => setHidden(!post.hidden)}
              disabled={busy}
            >
              {post.hidden ? <Eye /> : <EyeOff />} {post.hidden ? "Restore" : "Hide"}
            </Button>
          )}
          {mine && !post.hidden && (
            <Button variant="ghost" size="xs" className={action} onClick={() => setEditing(true)}>
              <PenSquare /> Edit
            </Button>
          )}
          {(mine || moderator) && (
            <Button variant="ghost" size="xs" className={action} onClick={() => onDelete(post)}>
              <Trash2 /> Delete
            </Button>
          )}
          {moderator && post.open_reports > 0 && !post.hidden && (
            <Button
              variant="ghost"
              size="xs"
              className={action}
              onClick={() => setHidden(false)}
              disabled={busy}
            >
              Dismiss reports
            </Button>
          )}
        </div>
      </div>
    </article>
  );
}

export default function Discussion() {
  const { id } = useParams();
  const { user } = useAuth();
  const [replyTo, setReplyTo] = useState(null);
  const [reporting, setReporting] = useState(null);
  const [deleting, setDeleting] = useState(null);

  const { data: course } = useQuery({
    queryKey: ["course", id],
    queryFn: () => api.entities.Course.get(id),
  });
  const { data, isLoading, error } = useQuery({
    queryKey: ["discussion", id],
    queryFn: () => api.discussion.list(id),
    retry: false,
  });

  const crumbs = [
    { label: "Courses", href: "/courses" },
    { label: course?.title || "Course", href: `/courses/${id}` },
    { label: "Discussion" },
  ];

  if (error) {
    return (
      <Page crumbs={crumbs} width="narrow">
        <Notice
          title={error.status === 403 ? "This discussion is private" : "The discussion couldn't load"}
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

  const posts = data?.posts || [];
  const moderator = !!data?.moderator;
  const threads = posts.filter((p) => !p.parent_id).reverse();
  const replies = (p) => posts.filter((r) => r.parent_id === p.id);
  const reports = posts.reduce((n, p) => n + (p.open_reports || 0), 0);

  return (
    <Page
      crumbs={crumbs}
      width="narrow"
      actions={
        moderator && (
          <Button asChild size="sm" variant="outline">
            <Link href={`/courses/${id}/learners`}>
              <Users /> Learners
            </Link>
          </Button>
        )
      }
    >
      <div className="space-y-8">
        <PageTitle
          title="Discussion"
          description="Only learners enrolled in this course can see it. Talk about how you’re applying what you learn. Please don’t post sensitive evidence or personal details about other people."
          meta={
            moderator && (
              <span>
                You moderate this discussion
                {reports > 0 && ` · ${reports} open ${reports === 1 ? "report" : "reports"}`}
              </span>
            )
          }
        />

        {data && <Composer courseId={id} placeholder="Start a conversation" />}

        {isLoading ? (
          <div className="space-y-6">
            {[0, 1, 2].map((i) => (
              <Skeleton key={i} className="h-16 w-full" />
            ))}
          </div>
        ) : threads.length === 0 ? (
          <EmptyState title="No posts yet">Be the first to start a conversation.</EmptyState>
        ) : (
          <div className="divide-y border-t">
            {threads.map((t) => (
              <div key={t.id} className="space-y-4 py-6">
                <Post
                  post={t}
                  courseId={id}
                  moderator={moderator}
                  mine={t.created_by_id === user?.id}
                  onReply={() => setReplyTo(replyTo === t.id ? null : t.id)}
                  onReport={setReporting}
                  onDelete={setDeleting}
                />
                {(replies(t).length > 0 || replyTo === t.id) && (
                  <div className="ml-11 space-y-4 border-l pl-4">
                    {replies(t).map((r) => (
                      <Post
                        key={r.id}
                        post={r}
                        courseId={id}
                        moderator={moderator}
                        mine={r.created_by_id === user?.id}
                        onReport={setReporting}
                        onDelete={setDeleting}
                      />
                    ))}
                    {replyTo === t.id && (
                      <Composer
                        courseId={id}
                        parentId={t.id}
                        placeholder={`Reply to ${t.author_name || "this post"}`}
                        autoFocus
                        onDone={() => setReplyTo(null)}
                      />
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
      <ReportDialog post={reporting} onOpenChange={(open) => !open && setReporting(null)} />
      <DeleteDialog post={deleting} courseId={id} onOpenChange={(open) => !open && setDeleting(null)} />
    </Page>
  );
}
