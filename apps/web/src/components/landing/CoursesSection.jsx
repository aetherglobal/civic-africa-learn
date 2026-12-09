import React, { useState } from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/api/client";
import { PILLARS, courseImage } from "@/lib/civic";
import { cn } from "@/lib/utils";
import { ArrowRight, Clock } from "@/components/icons";
import { RatingSummary, averageRating } from "@/components/app/Rating";

const SHOWN = 8;

// Starter courses first, then the best rated (ratings with few votes count for less).
const featuredScore = (c) =>
  (c.is_starter ? 10 : 0) + (averageRating(c) * c.rating_count) / (c.rating_count + 5);

const hours = (min) => {
  if (!min) return "Self-paced";
  if (min < 60) return `${min} min`;
  const h = Math.round(min / 6) / 10;
  return `${h} ${h === 1 ? "hr" : "hrs"}`;
};

function CourseTile({ course, className }) {
  const pillar = PILLARS[course.pillar];
  return (
    <Link
      href={`/courses/${course.id}`}
      className={cn(
        "group flex flex-col overflow-hidden rounded-xs bg-white text-ink outline-none transition hover:-translate-y-0.5 focus-visible:ring-2 focus-visible:ring-volt focus-visible:ring-offset-2 focus-visible:ring-offset-forest",
        className,
      )}
    >
      <div className="aspect-[16/10] overflow-hidden bg-surface-green">
        <img
          loading="lazy"
          decoding="async"
          src={courseImage(course)}
          alt=""
          className="size-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
      </div>
      <div className="flex flex-1 flex-col p-4">
        <div className="flex flex-wrap gap-1.5">
          <span
            className="rounded-xs px-2 py-1 text-xs font-semibold"
            style={{
              color: pillar?.color,
              background: `color-mix(in srgb, ${pillar?.color} 12%, transparent)`,
            }}
          >
            {pillar?.short || "Course"}
          </span>
          {/* "New" until the first learner rates it; after that the stars take over. */}
          {!course.rating_count && (
            <span className="rounded-xs bg-pine px-2 py-1 text-xs font-semibold text-white">New</span>
          )}
        </div>
        <h3 className="mb-4 mt-3 line-clamp-2 text-lg font-semibold leading-snug tracking-tight">
          {course.title}
        </h3>
        {course.rating_count > 0 && <RatingSummary course={course} className="-mt-2 mb-4 text-ink" />}
        <div className="mt-auto flex items-center border-t border-line-soft pt-3 text-sm text-steel">
          <span className="inline-flex items-center gap-1.5">
            <Clock className="size-4" /> {hours(course.duration_minutes)}
          </span>
        </div>
      </div>
    </Link>
  );
}

export default function CoursesSection() {
  const [filter, setFilter] = useState("featured");
  const { data: courses = [], isLoading } = useQuery({
    queryKey: ["courses", "landing"],
    queryFn: async () =>
      (await api.entities.Course.filter({ status: "published" }, { sort: "-created_date", limit: 200 }))
        .items,
  });

  const pillars = Object.entries(PILLARS).filter(([k]) => courses.some((c) => c.pillar === k));
  const shown = (
    filter === "featured"
      ? [...courses].sort((a, b) => featuredScore(b) - featuredScore(a))
      : courses.filter((c) => c.pillar === filter)
  ).slice(0, SHOWN);

  const chip = (key, label, count) => (
    <button
      key={key}
      type="button"
      role="tab"
      aria-selected={filter === key}
      onClick={() => setFilter(key)}
      className={cn(
        "inline-flex h-10 items-center gap-2 rounded-xs border px-4 text-sm font-medium transition-colors",
        filter === key
          ? "border-volt bg-volt text-ink"
          : "border-white/20 text-white/80 hover:border-white/50 hover:text-white",
      )}
    >
      {label}
      {count != null && <span className="tabular-nums opacity-60">{count}</span>}
    </button>
  );

  return (
    <section
      id="courses"
      className="mx-3 rounded-xs bg-forest px-5 py-20 text-white md:mx-4 md:px-8 md:py-28"
    >
      <div className="mx-auto max-w-7xl">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div>
            <h2 className="section-heading">Start here</h2>
            <p className="mt-4 max-w-lg text-lg text-white/70">
              {courses.length > 0
                ? `${courses.length} short courses, free to start. Rated by the learners who took them.`
                : "Short courses, free to start. Rated by the learners who took them."}
            </p>
          </div>
          <Link
            href="/courses"
            className="inline-flex min-h-14 items-center justify-center gap-3 self-start rounded-xs bg-volt px-6 py-4 text-lg font-medium text-ink transition hover:bg-volt-hover md:self-auto"
          >
            Browse all courses
            <ArrowRight className="size-5" />
          </Link>
        </div>

        {(isLoading || courses.length > 0) && (
          <>
            <div role="tablist" aria-label="Filter courses by pillar" className="mt-12 flex flex-wrap gap-2">
              {chip("featured", "Featured")}
              {pillars.map(([k, p]) => chip(k, p.short, courses.filter((c) => c.pillar === k).length))}
            </div>

            <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {isLoading
                ? Array.from({ length: SHOWN }, (_, i) => (
                    <div key={i} className="aspect-[4/5] animate-pulse rounded-xs bg-white/10" />
                  ))
                : shown.map((c, i) => (
                    // Phones get four cards; the rest are one tap away in the catalogue.
                    <CourseTile key={c.id} course={c} className={cn(i >= 4 && "hidden sm:flex")} />
                  ))}
            </div>
          </>
        )}
      </div>
    </section>
  );
}
