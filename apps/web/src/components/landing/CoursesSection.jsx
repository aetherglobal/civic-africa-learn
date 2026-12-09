import React, { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/api/client";
import { usePublishedCourses } from "@/hooks/useLearner";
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
        "group flex flex-col overflow-hidden rounded-xs border border-line-soft bg-white text-ink outline-none transition hover:-translate-y-0.5 focus-visible:ring-2 focus-visible:ring-volt focus-visible:ring-offset-2 focus-visible:ring-offset-white",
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
          <Badge
            style={{
              color: pillar?.color,
              background: `color-mix(in srgb, ${pillar?.color} 12%, transparent)`,
            }}
          >
            {pillar?.short || "Course"}
          </Badge>
          {/* "New" until the first learner rates it; after that the stars take over. */}
          {!course.rating_count && <Badge className="bg-pine text-white">New</Badge>}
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

// Same box as CourseTile, so the grid doesn't jump when courses arrive.
function CourseTileSkeleton() {
  return (
    <div aria-hidden className="flex flex-col overflow-hidden rounded-xs border border-line-soft">
      <Skeleton className="aspect-[16/10] rounded-none" />
      <div className="flex flex-1 flex-col p-4">
        <Skeleton className="h-5 w-20" />
        <Skeleton className="mt-3 h-5 w-11/12" />
        <Skeleton className="mb-4 mt-2 h-5 w-2/3" />
        <div className="mt-auto border-t border-line-soft pt-3">
          <Skeleton className="h-4 w-16" />
        </div>
      </div>
    </div>
  );
}

const OUTLINE = 5;

function OutlineSkeleton() {
  return (
    <div aria-hidden className="min-w-0 self-start border border-line-soft bg-surface px-5 py-1">
      {Array.from({ length: OUTLINE }, (_, i) => (
        <div key={i} className="flex gap-4 border-b border-line-soft py-3 last:border-0">
          <Skeleton className="h-4 w-6" />
          <Skeleton className="h-4 flex-1" />
        </div>
      ))}
    </div>
  );
}

// Same frame as Spotlight, shown while the catalogue loads.
function SpotlightSkeleton() {
  return (
    <div
      aria-hidden
      className="mt-6 grid gap-8 border border-line-soft p-6 md:mt-8 md:p-9 lg:grid-cols-2 lg:gap-10"
    >
      <div className="min-w-0">
        <Skeleton className="h-4 w-20" />
        <Skeleton className="mt-3 h-8 w-4/5 md:h-10" />
        <Skeleton className="mt-5 h-4 w-full" />
        <Skeleton className="mt-2 h-4 w-5/6" />
        <Skeleton className="mt-4 h-4 w-3/4" />
        <div className="mt-6 flex flex-wrap gap-3">
          <Skeleton className="h-[52px] w-40" />
          <Skeleton className="h-[52px] w-48" />
        </div>
      </div>
      <OutlineSkeleton />
    </div>
  );
}

// The Featured tab leads with one course: its pitch, enrol button and the start of its outline.
function Spotlight({ course }) {
  // Same queries and keys as the course page, so opening it next is instant.
  const { data: modules = [], isLoading: modulesLoading } = useQuery({
    queryKey: ["modules", course.id],
    queryFn: async () =>
      (await api.entities.Module.filter({ course_id: course.id }, { sort: "order", limit: 50 })).items,
  });
  const { data: lessons = [], isLoading: lessonsLoading } = useQuery({
    queryKey: ["lessons", course.id],
    queryFn: async () =>
      (await api.entities.Lesson.filter({ course_id: course.id }, { sort: "order", limit: 200 })).items,
  });
  const outline = modules.length ? modules : lessons;
  const unit = modules.length ? "modules" : "lessons";
  const facts = [
    modules.length > 0 && `${modules.length} modules`,
    lessons.length > 0 && `${lessons.length} lessons`,
    course.duration_minutes && `about ${hours(course.duration_minutes)}`,
    "free, with a certificate",
    lessons.some((l) => l.audio_url) && "audio available",
  ].filter(Boolean);

  return (
    <div className="mt-6 grid gap-8 border border-line-soft p-6 md:mt-8 md:p-9 lg:grid-cols-2 lg:gap-10">
      <div className="min-w-0">
        <p className="text-sm font-medium text-leaf">Start here</p>
        <h3 className="mt-2 text-2xl font-medium leading-tight tracking-tight md:text-[2rem]">
          {course.title}
        </h3>
        {course.summary && <p className="mt-4 text-base leading-relaxed text-steel">{course.summary}</p>}
        <p className="mt-3 text-base text-steel first-letter:uppercase">{facts.join(", ")}.</p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link
            href={`/courses/${course.id}`}
            className="inline-flex items-center rounded-xs bg-pine px-6 py-3.5 text-base font-medium text-white transition hover:bg-pine-hover"
          >
            Enroll for free
          </Link>
          <Link
            href={`/courses/${course.id}#outline`}
            className="inline-flex items-center rounded-xs border border-ink px-6 py-3.5 text-base font-medium transition hover:bg-ink hover:text-white"
          >
            View course outline
          </Link>
        </div>
      </div>
      {modulesLoading || lessonsLoading ? (
        <OutlineSkeleton />
      ) : (
        outline.length > 0 && (
          <ol className="min-w-0 self-start border border-line-soft bg-surface px-5 py-1">
            {outline.slice(0, OUTLINE).map((l, i) => (
              <li
                key={l.id}
                className="flex gap-4 border-b border-line-soft py-2.5 text-[15px] last:border-0"
              >
                <span className="w-6 shrink-0 text-sm font-medium tabular-nums text-leaf">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span className="min-w-0">{l.title}</span>
              </li>
            ))}
            {outline.length > OUTLINE && (
              <li className="py-2.5 text-sm text-steel">
                + {outline.length - OUTLINE} more {unit}
              </li>
            )}
          </ol>
        )
      )}
    </div>
  );
}

export default function CoursesSection() {
  const [filter, setFilter] = useState("featured");
  // Same query as the hero's learner summary, so the page fetches the catalogue once.
  const { data: courses = [], isLoading } = usePublishedCourses();

  const pillars = Object.entries(PILLARS).filter(([k]) => courses.some((c) => c.pillar === k));
  const featured = filter === "featured";
  const ranked = featured
    ? [...courses].sort((a, b) => featuredScore(b) - featuredScore(a))
    : courses.filter((c) => c.pillar === filter);
  const spotlight = featured ? ranked[0] : null;
  // Under the spotlight, one row of four; a pillar tab shows two rows.
  const shown = spotlight ? ranked.slice(1, 5) : ranked.slice(0, SHOWN);

  const chip = (key, label, count) => (
    <button
      key={key}
      type="button"
      role="tab"
      aria-selected={filter === key}
      onClick={() => setFilter(key)}
      className={cn(
        "-mb-px inline-flex h-12 shrink-0 items-center gap-2 border-b-2 px-1 text-base font-semibold transition-colors",
        filter === key ? "border-ink text-ink" : "border-transparent text-steel hover:text-ink",
      )}
    >
      {label}
      {count != null && <span className="tabular-nums opacity-60">{count}</span>}
    </button>
  );

  return (
    <section id="courses" className="bg-white text-ink">
      <div className="mx-auto max-w-7xl px-5 md:px-8">
        <h2 className="text-3xl font-semibold tracking-tight md:text-4xl">
          Free courses on mining, money and local government
        </h2>
        <p className="mt-3 max-w-2xl text-lg text-steel">
          Begin with our pilot course, then explore by topic as new courses open.
        </p>

        {(isLoading || courses.length > 0) && (
          <>
            <div
              role="tablist"
              aria-label="Filter courses by pillar"
              className="mt-8 flex gap-6 overflow-x-auto border-b border-line-soft"
            >
              {chip("featured", "Featured")}
              {pillars.map(([k, p]) => chip(k, p.short, courses.filter((c) => c.pillar === k).length))}
            </div>

            {isLoading ? <SpotlightSkeleton /> : spotlight && <Spotlight course={spotlight} />}

            <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {isLoading
                ? Array.from({ length: 4 }, (_, i) => <CourseTileSkeleton key={i} />)
                : shown.map((c, i) => (
                    // Phones get four cards; the rest are one tap away in the catalogue.
                    <CourseTile key={c.id} course={c} className={cn(i >= 4 && "hidden sm:flex")} />
                  ))}
            </div>
          </>
        )}

        <Link
          href="/courses"
          className="mt-10 inline-flex items-center gap-2 rounded-xs border border-ink px-5 py-3 text-base font-semibold transition hover:bg-ink hover:text-white"
        >
          Browse all courses
          <ArrowRight className="size-5" />
        </Link>
      </div>
    </section>
  );
}
