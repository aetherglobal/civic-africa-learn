"use client";
import React, { useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { usePublishedCourses } from "@/hooks/useLearner";
import CourseCard from "@/components/app/CourseCard";
import { EmptyState, Page, PageTitle } from "@/components/app/kit";
import { PILLARS, isFullAccess } from "@/lib/civic";
import { useAuth } from "@/lib/AuthContext";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Search, X } from "@/components/icons";

export default function Courses() {
  const params = useSearchParams();
  const router = useRouter();
  const pillar = params.get("pillar") || "all";
  const [q, setQ] = useState(params.get("q") || "");
  const { user } = useAuth();
  const { data: courses = [], isLoading } = usePublishedCourses();
  const visible = courses.filter((c) => c.scope !== "country_specific" || isFullAccess(user));
  const needle = q.trim().toLowerCase();
  const list = visible
    .filter((c) => pillar === "all" || c.pillar === pillar)
    .filter((c) => !needle || `${c.title} ${c.summary || ""}`.toLowerCase().includes(needle))
    .sort((a, b) => (b.is_starter ? 1 : 0) - (a.is_starter ? 1 : 0));

  const select = (key) =>
    router.replace(key === "all" ? "/courses" : `/courses?pillar=${key}`, { scroll: false });
  const count = (key) => visible.filter((c) => key === "all" || c.pillar === key).length;
  const filters = [["all", { short: "All" }], ...Object.entries(PILLARS)];

  return (
    <Page
      crumbs={[{ label: "Courses" }]}
      actions={
        <div className="relative w-44 sm:w-64">
          <Search className="pointer-events-none absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Filter by title or topic"
            className="h-8 pl-8 pr-8 text-sm md:text-sm"
            aria-label="Search courses"
          />
          {q && (
            <button
              type="button"
              onClick={() => setQ("")}
              aria-label="Clear search"
              className="absolute right-1.5 top-1/2 grid size-5 -translate-y-1/2 place-items-center rounded-xs text-muted-foreground hover:text-foreground"
            >
              <X className="size-3.5" />
            </button>
          )}
        </div>
      }
    >
      <div className="space-y-6">
        <PageTitle
          title="Courses"
          description="Free, open-licensed courses across five governance topics. Short lessons, a final quiz, and a certificate."
        />

        <div
          role="radiogroup"
          aria-label="Filter by topic"
          className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 md:mx-0 md:px-0"
        >
          {filters.map(([k, p]) => {
            const on = pillar === k;
            return (
              <button
                key={k}
                type="button"
                role="radio"
                aria-checked={on}
                onClick={() => select(k)}
                className={cn(
                  "inline-flex h-8 shrink-0 items-center gap-2 rounded-xs border px-3 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50",
                  on
                    ? "border-primary bg-primary/15 text-brand"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground",
                )}
              >
                {p.color && <span className="size-2 rounded-full" style={{ background: p.color }} />}
                {p.short}
                <span className="text-xs tabular-nums text-muted-foreground">{count(k)}</span>
              </button>
            );
          })}
        </div>

        {isLoading ? (
          <div className="grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
            {[0, 1, 2].map((i) => (
              <div key={i} className="space-y-3">
                <Skeleton className="aspect-[16/10] w-full" />
                <Skeleton className="h-4 w-2/3" />
                <Skeleton className="h-4 w-full" />
              </div>
            ))}
          </div>
        ) : list.length === 0 ? (
          <EmptyState
            title={needle ? `No courses match “${q.trim()}”` : "No courses in this topic yet"}
            action={
              needle || pillar !== "all" ? (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setQ("");
                    select("all");
                  }}
                >
                  Clear filters
                </Button>
              ) : null
            }
          >
            {needle
              ? "Try a broader word, or browse all topics."
              : "Know this topic well? You can contribute the first course."}
          </EmptyState>
        ) : (
          <div className="grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
            {list.map((c) => (
              <CourseCard key={c.id} course={c} />
            ))}
          </div>
        )}
      </div>
    </Page>
  );
}
