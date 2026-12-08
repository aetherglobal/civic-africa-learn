"use client";
import React, { useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/AuthContext";
import { useLearnerSummary } from "@/hooks/useLearner";
import { isFullAccess, pillarOf } from "@/lib/civic";
import { cn, formatDate } from "@/lib/utils";
import EnrolledCard from "@/components/dashboard/EnrolledCard";
import NextLessonCard from "@/components/dashboard/NextLessonCard";
import { EmptyState, List, Page, Section, Stats, TextLink } from "@/components/app/kit";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Check, ChevronRight } from "@/components/icons";

const greeting = () => {
  const h = new Date().getHours();
  return h < 12 ? "Good morning" : h < 18 ? "Good afternoon" : "Good evening";
};

function Panel({ title, action, children }) {
  return (
    <section className="rounded-xs border p-4">
      <div className="mb-3 flex items-center justify-between gap-3">
        <h2 className="text-sm font-medium">{title}</h2>
        {action}
      </div>
      {children}
    </section>
  );
}

function Checklist({ items, done }) {
  return (
    <Panel
      title="Getting started"
      action={
        <span className="text-sm tabular-nums text-muted-foreground">
          {done}/{items.length}
        </span>
      }
    >
      <ol className="-mx-2 space-y-0.5">
        {items.map((item) => (
          <li key={item.label}>
            <Link
              href={item.href}
              className={cn(
                "group flex h-9 items-center gap-2.5 rounded-xs px-2 text-sm transition-colors hover:bg-muted",
                item.done ? "text-muted-foreground" : "font-medium text-foreground",
              )}
            >
              <span
                className={cn(
                  "grid size-4 shrink-0 place-items-center rounded-full border",
                  item.done ? "border-brand bg-brand text-brand-foreground" : "border-input",
                )}
              >
                {item.done && <Check className="size-2.5" strokeWidth={3} />}
              </span>
              <span className={cn("flex-1", item.done && "line-through decoration-foreground/25")}>
                {item.label}
              </span>
              {!item.done && (
                <ChevronRight className="size-4 text-muted-foreground group-hover:text-foreground" />
              )}
            </Link>
          </li>
        ))}
      </ol>
    </Panel>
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

  const enrolledIds = new Set(s.enrollments.map((e) => e.course_id));
  const suggested = s.courses.filter((c) => !enrolledIds.has(c.id)).slice(0, 4);
  const firstName = (user?.full_name || "Learner").split(" ")[0];
  const nextCourse = s.next ? s.byId[s.next.course_id] : null;
  const row = "border-b px-4 py-6 md:px-6";

  return (
    <Page crumbs={[{ label: "Home" }]} bodyClassName="p-0 md:p-0">
      <section className="px-4 py-6 md:px-6">
        <h1 className="text-2xl font-semibold tracking-tight" suppressHydrationWarning>
          {greeting()}, {firstName}
        </h1>
        <p className="mt-1 text-sm text-muted-foreground" suppressHydrationWarning>
          {formatDate(null, { weekday: "long" })}
        </p>
      </section>

      <section className={row}>
        <Stats
          items={[
            ["In progress", s.isLoading ? "–" : s.inProgress.length],
            ["Lessons done", s.isLoading ? "–" : s.lessonsDone],
            ["Certificates", s.isLoading ? "–" : s.certs.length],
            ["Courses available", s.isLoading ? "–" : s.courses.length],
          ]}
        />
      </section>

      <section className={row}>
        <Section title="Continue learning">
          <NextLessonCard enrollment={s.next} course={nextCourse} loading={s.isLoading} />
        </Section>
      </section>

      <div className="grid lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="min-w-0 lg:border-r">
          <section className={row}>
            <Section
              title="Your courses"
              count={s.isLoading ? null : s.active.length}
              action={s.active.length > 0 && <TextLink href="/courses">Find more</TextLink>}
            >
              {s.isLoading ? (
                <Skeleton className="h-24 w-full" />
              ) : s.active.length === 0 ? (
                <EmptyState
                  title="No courses yet"
                  action={
                    <Button asChild size="sm">
                      <Link href="/courses">Choose a course</Link>
                    </Button>
                  }
                >
                  Courses you enroll in appear here with your progress.
                </EmptyState>
              ) : (
                <List>
                  {s.active.map((e) => (
                    <EnrolledCard key={e.id} enrollment={e} course={s.byId[e.course_id]} />
                  ))}
                </List>
              )}
            </Section>
          </section>

          {suggested.length > 0 && (
            <section className={row}>
              <Section title="Suggested for you" action={<TextLink href="/courses">All courses</TextLink>}>
                <List>
                  {suggested.map((c) => (
                    <li key={c.id}>
                      <Link
                        href={`/courses/${c.id}`}
                        className="group flex items-center gap-3 px-4 py-3 text-sm transition-colors hover:bg-muted/50"
                      >
                        <span
                          className="size-2 shrink-0 rounded-full"
                          style={{ background: pillarOf(c.pillar).color }}
                        />
                        <span className="min-w-0 flex-1 truncate font-medium">{c.title}</span>
                        <span className="hidden w-36 shrink-0 truncate text-muted-foreground md:block">
                          {pillarOf(c.pillar).short}
                        </span>
                        <span className="w-14 shrink-0 text-right tabular-nums text-muted-foreground">
                          {c.duration_minutes || 30} min
                        </span>
                        <ChevronRight className="size-4 shrink-0 text-muted-foreground group-hover:text-foreground" />
                      </Link>
                    </li>
                  ))}
                </List>
              </Section>
            </section>
          )}
        </div>

        <aside className="space-y-4 border-b px-4 py-6 md:px-6">
          {s.checklistDone < s.checklist.length && <Checklist items={s.checklist} done={s.checklistDone} />}

          <Panel
            title="Certificates"
            action={s.certs.length > 0 && <TextLink href="/certificates">View all</TextLink>}
          >
            {s.certs.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                Pass a course&apos;s final quiz to earn a certificate anyone can verify.
              </p>
            ) : (
              <ul className="-mx-2 space-y-0.5">
                {s.certs.slice(0, 4).map((c) => (
                  <li key={c.id}>
                    <Link
                      href={`/certificates/${c.id}`}
                      className="flex flex-col rounded-xs px-2 py-1.5 transition-colors hover:bg-muted"
                    >
                      <span className="truncate text-sm font-medium">{c.course_title}</span>
                      <span className="font-mono text-xs text-muted-foreground">
                        {c.verification_code} · {c.score}%
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </Panel>

          {!isFullAccess(user) && (
            <section className="rounded-xs bg-mist p-4">
              <h2 className="text-sm font-medium">Basic access</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Every lesson is free to watch. A steward can grant full access to unlock quizzes, certificates
                and country courses.
              </p>
            </section>
          )}
        </aside>
      </div>
    </Page>
  );
}
