"use client";
import React, { useEffect, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/api/client";
import { useAuth } from "@/lib/AuthContext";
import { getLessonCount, useLearnerSummary } from "@/hooks/useLearner";
import { courseImage, isFullAccess, pillarOf } from "@/lib/civic";
import CourseCard from "@/components/app/CourseCard";
import { Meter, PillarTag } from "@/components/app/kit";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ArrowRight, ChevronLeft, ChevronRight, Play } from "@/components/icons";

const greeting = () => {
  const h = new Date().getHours();
  return h < 12 ? "Good morning" : h < 18 ? "Good afternoon" : "Good evening";
};

function useNextLesson(enrollment, course) {
  return useQuery({
    queryKey: ["nextLesson", course?.id, enrollment?.completed_lesson_ids],
    enabled: !!course && !!enrollment,
    queryFn: async () => {
      const { items } = await api.entities.Lesson.filter(
        { course_id: course.id },
        { sort: "order", limit: 100 },
      );
      const done = new Set(enrollment.completed_lesson_ids || []);
      return { lesson: items.find((l) => !done.has(l.id)) || null, total: items.length };
    },
  });
}

// Featured block: the course in progress, or a starter course for someone who hasn't enrolled yet.
function Hero({ enrollment, course, firstName, stats }) {
  const { data } = useNextLesson(enrollment, course);
  const done = enrollment?.completed_lesson_ids?.length || 0;
  const lesson = data?.lesson;
  const href = !enrollment
    ? `/courses/${course.id}`
    : lesson
      ? `/courses/${course.id}/learn?lesson=${lesson.id}`
      : `/courses/${course.id}/quiz`;
  const cta = !enrollment ? "Start this course" : lesson ? "Resume lesson" : "Take the final quiz";

  return (
    <section className="grid items-center gap-8 px-4 pb-10 pt-8 md:px-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] lg:gap-12">
      <div className="min-w-0 space-y-5 border-t pt-8 lg:pt-10">
        <p className="text-sm text-muted-foreground" suppressHydrationWarning>
          {greeting()}, {firstName}
        </p>
        <h1 className="font-display text-4xl font-semibold leading-[1.05] tracking-tight md:text-5xl">
          {course.title}
        </h1>
        <p className="line-clamp-3 max-w-xl text-base leading-relaxed text-muted-foreground md:text-lg">
          {enrollment && lesson ? (
            <>
              Up next: <span className="font-medium text-foreground">{lesson.title}</span>
            </>
          ) : (
            course.summary
          )}
        </p>
        {enrollment && data && (
          <div className="flex max-w-sm items-center gap-3">
            <Meter total={data.total} done={done} label="Lessons completed" />
            <span className="whitespace-nowrap text-sm tabular-nums text-muted-foreground">
              {done}/{data.total} lessons
            </span>
          </div>
        )}
        <div className="flex flex-wrap items-center gap-x-6 gap-y-4 pt-1">
          <Button asChild size="lg">
            <Link href={href}>
              {cta} <ArrowRight />
            </Link>
          </Button>
          <dl className="flex gap-6 text-sm">
            {stats.map(([label, value]) => (
              <div key={label}>
                <dt className="text-muted-foreground">{label}</dt>
                <dd className="text-lg font-semibold tabular-nums">{value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
      <Link
        href={href}
        className="group relative block aspect-video overflow-hidden rounded-xs bg-muted"
        aria-label={cta}
      >
        <img
          loading="lazy"
          decoding="async"
          src={courseImage(course)}
          alt=""
          className="card-zoom size-full object-cover"
        />
        <span className="absolute inset-0 grid place-items-center">
          <span className="grid size-16 place-items-center rounded-full bg-background/90 text-brand shadow-lg transition-transform group-hover:scale-105">
            <Play className="size-7 translate-x-0.5" />
          </span>
        </span>
        <span className="absolute bottom-3 left-3 rounded-xs bg-background/90 px-2.5 py-1">
          <PillarTag pillar={course.pillar} long className="text-foreground" />
        </span>
      </Link>
    </section>
  );
}

function ContinueCard({ enrollment, course }) {
  const { data: total = 0 } = useQuery({
    queryKey: ["lessonCount", course.id],
    queryFn: () => getLessonCount(course.id),
  });
  const done = enrollment.completed_lesson_ids?.length || 0;
  return (
    <Link href={`/courses/${course.id}/learn`} className="group block space-y-3">
      <div className="relative aspect-video overflow-hidden rounded-xs bg-muted">
        <img
          loading="lazy"
          decoding="async"
          src={courseImage(course)}
          alt=""
          className="card-zoom size-full object-cover"
        />
        <span className="absolute bottom-3 right-3 rounded-xs bg-foreground/85 px-2 py-1 text-xs font-medium tabular-nums text-background">
          {done}/{total} lessons
        </span>
        <Meter
          total={total}
          done={done}
          className="absolute inset-x-0 bottom-0 h-1 rounded-none bg-background/40"
        />
      </div>
      <div className="space-y-1">
        <h3 className="text-lg font-semibold leading-snug underline-offset-[3px] group-hover:underline">
          {course.title}
        </h3>
        <p className="line-clamp-1 text-sm text-muted-foreground">{pillarOf(course.pillar).label}</p>
      </div>
    </Link>
  );
}

// Horizontal row with scroll-snap; arrows page by the visible width.
function Row({ title, action, children }) {
  const ref = useRef(null);
  const page = (dir) => ref.current?.scrollBy({ left: dir * ref.current.clientWidth, behavior: "smooth" });
  const arrow =
    "grid size-9 place-items-center rounded-full border bg-background text-muted-foreground transition-colors hover:bg-muted hover:text-foreground";
  return (
    <section className="space-y-4 px-4 py-6 md:px-8">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-2xl font-semibold tracking-tight">{title}</h2>
        <div className="flex items-center gap-2">
          {action}
          <button
            type="button"
            className={arrow}
            onClick={() => page(-1)}
            aria-label={`Scroll ${title} back`}
          >
            <ChevronLeft className="size-4" />
          </button>
          <button
            type="button"
            className={arrow}
            onClick={() => page(1)}
            aria-label={`Scroll ${title} forward`}
          >
            <ChevronRight className="size-4" />
          </button>
        </div>
      </div>
      <ul
        ref={ref}
        className="-mx-4 flex snap-x snap-mandatory scroll-px-4 gap-5 overflow-x-auto px-4 pb-2 [scrollbar-width:none] md:-mx-8 md:scroll-px-8 md:px-8"
      >
        {React.Children.map(children, (child) => (
          <li className="w-[78%] shrink-0 snap-start sm:w-[calc((100%-1.25rem)/2)] xl:w-[calc((100%-3.75rem)/4)]">
            {child}
          </li>
        ))}
      </ul>
    </section>
  );
}

export default function Dashboard() {
  const { user } = useAuth();
  const s = useLearnerSummary();

  const router = useRouter();
  const needsOnboarding = user && !user.onboarded;
  useEffect(() => {
    if (needsOnboarding) router.replace("/onboarding");
  }, [needsOnboarding, router]);
  if (needsOnboarding) return null;

  const firstName = (user?.full_name || "Learner").split(" ")[0];
  const enrolledIds = new Set(s.enrollments.map((e) => e.course_id));
  const open = s.courses.filter(
    (c) => !enrolledIds.has(c.id) && (c.scope !== "country_specific" || isFullAccess(user)),
  );
  const featured = s.next ? s.byId[s.next.course_id] : open.find((c) => c.is_starter) || open[0];
  const continuing = s.inProgress.filter((e) => e !== s.next);
  const finished = s.active.filter((e) => e.status === "completed");

  if (s.isLoading) {
    return (
      <div className="grid gap-8 px-4 py-8 md:px-8 lg:grid-cols-2">
        <div className="space-y-4 pt-10">
          <Skeleton className="h-4 w-40" />
          <Skeleton className="h-12 w-4/5" />
          <Skeleton className="h-16 w-full" />
        </div>
        <Skeleton className="aspect-video w-full rounded-xs" />
      </div>
    );
  }

  return (
    <div className="pb-10">
      {featured ? (
        <Hero
          enrollment={s.next}
          course={featured}
          firstName={firstName}
          stats={[
            ["Lessons done", s.lessonsDone],
            ["Certificates", s.certs.length],
          ]}
        />
      ) : (
        <section className="px-4 py-10 md:px-8">
          <h1 className="font-display text-4xl font-semibold tracking-tight">
            {greeting()}, {firstName}
          </h1>
          <p className="mt-2 text-muted-foreground">New courses are on the way. Check back soon.</p>
        </section>
      )}

      {continuing.length > 0 && (
        <Row title="Continue learning">
          {continuing.map((e) => (
            <ContinueCard key={e.id} enrollment={e} course={s.byId[e.course_id]} />
          ))}
        </Row>
      )}

      {open.length > 0 && (
        <Row
          title="New on Civic Commons"
          action={
            <Link href="/courses" className="mr-2 hidden text-sm text-brand hover:underline sm:inline">
              All courses
            </Link>
          }
        >
          {open.slice(0, 12).map((c) => (
            <CourseCard key={c.id} course={c} badge="New" />
          ))}
        </Row>
      )}

      {finished.length > 0 && (
        <Row title="Completed">
          {finished.map((e) => (
            <CourseCard key={e.id} course={s.byId[e.course_id]} badge="Done" />
          ))}
        </Row>
      )}
    </div>
  );
}
