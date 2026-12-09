"use client";
import React, { useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { usePublishedCourses } from "@/hooks/useLearner";
import CourseCard from "@/components/app/CourseCard";
import { EmptyState, FilterChip, Page, PageTitle, SearchField, Toolbar } from "@/components/app/kit";
import { PILLARS, isFullAccess } from "@/lib/civic";
import { useAuth } from "@/lib/AuthContext";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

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
    <Page crumbs={[{ label: "Courses" }]}>
      <div className="space-y-8">
        <PageTitle
          title="Courses"
          description="Free, open-licensed courses across five governance topics. Short lessons, a final quiz, and a certificate."
        />

        <Toolbar>
          <div
            role="radiogroup"
            aria-label="Filter by topic"
            className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 md:mx-0 md:px-0"
          >
            {filters.map(([k, p]) => (
              <FilterChip
                key={k}
                role="radio"
                aria-checked={pillar === k}
                on={pillar === k}
                color={p.color}
                count={count(k)}
                onClick={() => select(k)}
              >
                {p.short}
              </FilterChip>
            ))}
          </div>
          <SearchField
            value={q}
            onChange={setQ}
            placeholder="Filter by title or topic"
            label="Search courses"
          />
        </Toolbar>

        {isLoading ? (
          <div className="grid gap-x-6 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
            {[0, 1, 2].map((i) => (
              <div key={i} className="space-y-3">
                <Skeleton className="aspect-[16/10] w-full" />
                <Skeleton className="h-3 w-1/3" />
                <Skeleton className="h-5 w-2/3" />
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
          <div className="grid gap-x-6 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
            {list.map((c) => (
              <CourseCard key={c.id} course={c} />
            ))}
          </div>
        )}
      </div>
    </Page>
  );
}
