"use client";
import React, { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { api } from "@/api/client";
import { cn, timeAgo } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Loader2 } from "@/components/icons";
import { Skeleton } from "@/components/ui/skeleton";

const STAR = "M12 2.5l2.9 6.1 6.6.8-4.9 4.6 1.3 6.6L12 17.3l-5.9 3.3 1.3-6.6-4.9-4.6 6.6-.8z";

export const averageRating = (c) => (c?.rating_count ? c.rating_total / c.rating_count : 0);

/** Read-only stars; fractional values fill part of a star. */
function Stars({ value = 0, className, starClassName = "size-3.5" }) {
  return (
    <span className={cn("inline-flex", className)} aria-hidden>
      {[0, 1, 2, 3, 4].map((i) => {
        const fill = Math.max(0, Math.min(1, value - i));
        return (
          <span key={i} className={cn("relative", starClassName)}>
            <svg viewBox="0 0 24 24" className="absolute inset-0 size-full fill-current opacity-25">
              <path d={STAR} />
            </svg>
            <span className="absolute inset-y-0 left-0 overflow-hidden" style={{ width: `${fill * 100}%` }}>
              <svg viewBox="0 0 24 24" className={cn("h-full fill-current", starClassName)}>
                <path d={STAR} />
              </svg>
            </span>
          </span>
        );
      })}
    </span>
  );
}

/** "4.8 ★★★★★ (124)", or "New" before anyone has rated. */
export function RatingSummary({ course, className, starClassName, showCount = true }) {
  const avg = averageRating(course);
  if (!course?.rating_count)
    return (
      <Badge variant="brand" className="h-6 rounded-xs">
        New
      </Badge>
    );
  return (
    <span
      className={cn("inline-flex items-center gap-1.5 text-sm tabular-nums", className)}
      aria-label={`Rated ${avg.toFixed(1)} out of 5 by ${course.rating_count} learners`}
    >
      <span className="font-semibold">{avg.toFixed(1)}</span>
      <Stars value={avg} className="text-amber-500" starClassName={starClassName} />
      {showCount && <span className="opacity-70">({course.rating_count.toLocaleString()})</span>}
    </span>
  );
}

function StarPicker({ value, onChange }) {
  const [hover, setHover] = useState(0);
  const labels = ["Poor", "Fair", "Good", "Very good", "Excellent"];
  return (
    <div className="flex items-center gap-3">
      <div role="radiogroup" aria-label="Your rating" className="flex" onMouseLeave={() => setHover(0)}>
        {[1, 2, 3, 4, 5].map((n) => (
          <button
            key={n}
            type="button"
            role="radio"
            aria-checked={value === n}
            aria-label={`${n} star${n > 1 ? "s" : ""}`}
            onMouseEnter={() => setHover(n)}
            onClick={() => onChange(n)}
            className="p-0.5 text-amber-500 transition-transform active:scale-90"
          >
            <svg
              viewBox="0 0 24 24"
              className={cn("size-6", n <= (hover || value) ? "fill-current" : "fill-muted")}
            >
              <path d={STAR} />
            </svg>
          </button>
        ))}
      </div>
      <span className="text-sm text-muted-foreground">{labels[(hover || value) - 1] || "Tap to rate"}</span>
    </div>
  );
}

/** Rating form for an enrolled learner; edits their existing rating if they have one. */
export function RateCourse({ courseId }) {
  const qc = useQueryClient();
  const { data: mine, isLoading } = useQuery({
    queryKey: ["myRating", courseId],
    queryFn: () => api.myRating(courseId),
  });
  const [draft, setDraft] = useState(null);
  const [busy, setBusy] = useState(false);
  const form = draft ?? { rating: mine?.rating || 0, review: mine?.review || "" };

  if (isLoading)
    return (
      <div className="space-y-3" aria-busy="true">
        <Skeleton className="h-4 w-28" />
        <Skeleton className="h-6 w-36" />
        <Skeleton className="h-20 w-full" />
        <Skeleton className="h-8 w-32" />
      </div>
    );
  const submit = async () => {
    if (!form.rating) return toast.error("Pick a star rating first.");
    setBusy(true);
    try {
      await api.rateCourse(courseId, form);
      toast.success(mine ? "Rating updated" : "Thanks for rating this course");
      setDraft(null);
      for (const key of [["myRating", courseId], ["course", courseId], ["reviews", courseId], ["courses"]])
        qc.invalidateQueries({ queryKey: key });
    } catch (e) {
      toast.error(e.message || "Couldn't save your rating");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-3">
      <p className="text-sm font-medium">{mine ? "Your rating" : "Rate this course"}</p>
      <StarPicker value={form.rating} onChange={(rating) => setDraft({ ...form, rating })} />
      <Textarea
        rows={3}
        value={form.review}
        onChange={(e) => setDraft({ ...form, review: e.target.value })}
        placeholder="What did you learn? What could be clearer? (optional)"
        aria-label="Review"
      />
      <Button size="sm" variant="outline" onClick={submit} disabled={busy || (!draft && !!mine)}>
        {busy && <Loader2 className="animate-spin" />} {mine ? "Update rating" : "Submit rating"}
      </Button>
    </div>
  );
}

export function Reviews({ courseId }) {
  const { data: reviews = [] } = useQuery({
    queryKey: ["reviews", courseId],
    queryFn: async () =>
      (await api.entities.CourseRating.filter({ course_id: courseId }, { sort: "-updated_date", limit: 20 }))
        .items,
  });
  const written = reviews.filter((r) => r.review);
  if (!written.length) return null;
  return (
    <ul className="divide-y rounded-xs border">
      {written.map((r) => (
        <li key={r.id} className="space-y-1.5 p-4">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
            <span className="font-medium">{r.learner_name || "Learner"}</span>
            <Stars value={r.rating} className="text-amber-500" />
            <span className="text-xs text-muted-foreground">{timeAgo(r.updated_date)}</span>
          </div>
          <p className="whitespace-pre-line text-sm leading-relaxed text-muted-foreground">{r.review}</p>
        </li>
      ))}
    </ul>
  );
}
