"use client";
import React from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { api } from "@/api/client";
import { useAuth } from "@/lib/AuthContext";
import { courseImage } from "@/lib/civic";
import { ArrowRight, Award, Lock, MessageCircle } from "@/components/icons";
import { Dial, Meter, Notice, Page, PillarTag, Properties, Section } from "@/components/app/kit";
import { cn } from "@/lib/utils";
import { RateCourse, RatingSummary, Reviews } from "@/components/app/Rating";
import { isFullAccess } from "@/lib/civic";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";

export default function CourseDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const router = useRouter();
  const qc = useQueryClient();

  const { data: course, isLoading } = useQuery({
    queryKey: ["course", id],
    queryFn: () => api.entities.Course.get(id),
  });
  const { data: modules = [] } = useQuery({
    queryKey: ["modules", id],
    queryFn: async () =>
      (await api.entities.Module.filter({ course_id: id }, { sort: "order", limit: 50 })).items,
  });
  const { data: lessons = [] } = useQuery({
    queryKey: ["lessons", id],
    queryFn: async () =>
      (await api.entities.Lesson.filter({ course_id: id }, { sort: "order", limit: 200 })).items,
  });
  const { data: enrollment } = useQuery({
    queryKey: ["enrollment", id, user?.id],
    enabled: !!user,
    queryFn: async () =>
      (await api.entities.Enrollment.filter({ course_id: id, created_by_id: user.id }, { limit: 1 }))
        .items[0] || null,
  });
  const { data: cert } = useQuery({
    queryKey: ["cert", id, user?.id],
    enabled: !!user,
    queryFn: async () =>
      (await api.entities.Certificate.filter({ course_id: id, created_by_id: user.id }, { limit: 1 }))
        .items[0] || null,
  });

  const crumbs = (title) => [{ label: "Courses", href: "/courses" }, { label: title }];
  if (isLoading) {
    return (
      <Page crumbs={crumbs("…")}>
        <div className="space-y-4">
          <Skeleton className="h-4 w-40" />
          <Skeleton className="h-8 w-2/3" />
          <Skeleton className="h-64 w-full" />
        </div>
      </Page>
    );
  }
  if (!course) {
    return (
      <Page crumbs={crumbs("Not found")}>
        <Notice
          title="Course not found"
          action={
            <Button asChild variant="outline">
              <Link href="/courses">Browse courses</Link>
            </Button>
          }
        >
          It may have been unpublished, or the link is wrong.
        </Notice>
      </Page>
    );
  }

  const done = new Set(enrollment?.completed_lesson_ids || []);
  const allDone = lessons.length > 0 && done.size >= lessons.length;
  const firstOpen = lessons.find((l) => !done.has(l.id)) || lessons[0];
  const full = isFullAccess(user);
  const lockedCourse = course.scope === "country_specific" && !full;
  const moderator = user?.role === "admin" || (user && course.created_by_id === user.id);

  const enroll = async () => {
    if (!user) return router.push("/register");
    try {
      await api.enroll(id);
    } catch (e) {
      return toast.error(e.message);
    }
    qc.invalidateQueries({ queryKey: ["enrollment", id] });
    qc.invalidateQueries({ queryKey: ["enrollments"] });
    if (lessons[0]) router.push(`/courses/${id}/learn?lesson=${lessons[0].id}`);
  };

  const primaryAction = lockedCourse ? (
    <Button variant="secondary" disabled className="w-full">
      <Lock /> Full access needed
    </Button>
  ) : !enrollment ? (
    <Button className="w-full" onClick={enroll}>
      Enroll for free
    </Button>
  ) : allDone ? (
    cert ? (
      <Button asChild className="w-full">
        <Link href={`/certificates/${cert.id}`}>
          <Award /> View certificate
        </Link>
      </Button>
    ) : (
      <Button asChild className="w-full">
        <Link href={`/courses/${id}/quiz`}>
          Take the final quiz <ArrowRight />
        </Link>
      </Button>
    )
  ) : (
    firstOpen && (
      <Button asChild className="w-full">
        <Link href={`/courses/${id}/learn?lesson=${firstOpen.id}`}>
          {done.size ? "Continue" : "Start"} course <ArrowRight />
        </Link>
      </Button>
    )
  );

  return (
    <Page crumbs={crumbs(course.title)}>
      <div className="grid gap-x-12 gap-y-8 lg:grid-cols-[minmax(0,1fr)_300px]">
        <div className="min-w-0 space-y-8 lg:col-start-1 lg:row-start-1">
          <header className="animate-rise space-y-3">
            <div className="flex flex-wrap items-center gap-3">
              <PillarTag pillar={course.pillar} long />
              {course.code && <span className="font-mono text-xs text-muted-foreground">{course.code}</span>}
              <RatingSummary course={course} />
            </div>
            <h1 className="type-display">{course.title}</h1>
            <p className="max-w-2xl text-base leading-relaxed text-muted-foreground md:text-lg">
              {course.objective || course.summary}
            </p>
          </header>

          <div className="relative aspect-video overflow-hidden rounded-xs bg-muted sm:aspect-[21/8]">
            <img
              loading="lazy"
              decoding="async"
              src={courseImage(course)}
              alt=""
              className="absolute inset-0 size-full object-cover"
            />
          </div>
        </div>

        <aside className="space-y-4 rounded-xs border p-4 lg:sticky lg:top-6 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:self-start">
          {enrollment ? (
            <div className="space-y-2">
              <div className="flex items-baseline justify-between text-sm">
                <span className="font-medium">Your progress</span>
                <span className="tabular-nums text-muted-foreground">
                  {done.size}/{lessons.length}
                </span>
              </div>
              <Meter total={lessons.length} done={done.size} label="Course progress" />
            </div>
          ) : (
            <p className="text-sm leading-relaxed text-muted-foreground">
              Free to enroll. Your progress saves after every lesson.
            </p>
          )}
          {primaryAction}
          {(enrollment || moderator) && (
            <Button asChild variant="outline" className="w-full">
              <Link href={`/courses/${id}/discussion`}>
                <MessageCircle /> Course discussion
              </Link>
            </Button>
          )}
          <Properties
            className="border-t"
            items={[
              ["Topic", <PillarTag key="p" pillar={course.pillar} />],
              [
                "Lessons",
                <span key="l" className="tabular-nums">
                  {lessons.length}
                </span>,
              ],
              [
                "Duration",
                <span key="d" className="tabular-nums">
                  {course.duration_minutes || 30} min
                </span>,
              ],
              ["Rating", <RatingSummary key="r" course={course} />],
              ["Language", course.language || "English"],
              [
                "Certificate",
                <span key="m">
                  Finish every lesson, then score{" "}
                  <span className="tabular-nums">{course.pass_mark ?? 70}%</span> or more on the final quiz
                </span>,
              ],
              course.scope === "country_specific" && ["Country", course.country],
            ]}
          />
          {enrollment && (
            <div className="border-t pt-4">
              <RateCourse courseId={id} />
            </div>
          )}
        </aside>

        <div className="min-w-0 space-y-8 lg:col-start-1 lg:row-start-2">
          {lockedCourse && (
            <Alert variant="info">
              <Lock />
              <AlertTitle>Country-specific course</AlertTitle>
              <AlertDescription>
                This course covers {course.country} and is open to learners with full access in{" "}
                {course.country}. Ask a steward to upgrade your access to enroll.
              </AlertDescription>
            </Alert>
          )}

          <Section
            id="outline"
            title="Syllabus"
            className="scroll-mt-20"
            count={`${modules.length} ${modules.length === 1 ? "module" : "modules"} · ${lessons.length} ${lessons.length === 1 ? "lesson" : "lessons"}`}
          >
            <div className="space-y-4">
              {modules.map((m, mi) => {
                const ml = lessons.filter((l) => l.module_id === m.id);
                const mDone = ml.filter((l) => done.has(l.id)).length;
                return (
                  <div key={m.id} className="overflow-hidden rounded-xs border">
                    <div className="flex h-11 items-center justify-between gap-4 border-b bg-muted/50 px-4">
                      <h3 className="truncate text-sm font-medium">
                        <span className="mr-2 font-normal tabular-nums text-muted-foreground">
                          {String(mi + 1).padStart(2, "0")}
                        </span>
                        {m.title}
                      </h3>
                      {enrollment && (
                        <span className="shrink-0 text-sm tabular-nums text-muted-foreground">
                          {mDone}/{ml.length}
                        </span>
                      )}
                    </div>
                    <ul className="divide-y">
                      {ml.map((l) => {
                        const idx = lessons.findIndex((x) => x.id === l.id);
                        const unlocked =
                          !!enrollment && (idx === 0 || done.has(lessons[idx - 1].id) || done.has(l.id));
                        const isDone = done.has(l.id);
                        const isNext = enrollment && firstOpen?.id === l.id && !isDone;
                        const row = (
                          <div
                            className={cn(
                              "flex items-center gap-3 px-4 py-3 text-sm",
                              !unlocked && "text-muted-foreground",
                            )}
                          >
                            {unlocked || isDone ? (
                              <Dial done={isDone ? 1 : 0} total={1} label={isDone ? "Done" : "Not done"} />
                            ) : (
                              <Lock className="size-3.5 shrink-0 text-muted-foreground" aria-label="Locked" />
                            )}
                            <span
                              className={cn(
                                "min-w-0 flex-1 truncate",
                                isNext ? "font-semibold" : unlocked && "font-medium",
                              )}
                            >
                              {l.title}
                            </span>
                            {isNext && <Badge variant="brand">Up next</Badge>}
                            <span className="w-14 shrink-0 text-right tabular-nums text-muted-foreground">
                              {l.duration_minutes || 8} min
                            </span>
                          </div>
                        );
                        return (
                          <li key={l.id}>
                            {unlocked ? (
                              <Link
                                href={`/courses/${id}/learn?lesson=${l.id}`}
                                className="block transition-colors hover:bg-muted/50"
                              >
                                {row}
                              </Link>
                            ) : (
                              row
                            )}
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                );
              })}
            </div>
          </Section>

          {course.rating_count > 0 && (
            <Section title="Learner reviews" count={course.rating_count}>
              <Reviews courseId={id} />
            </Section>
          )}
        </div>
      </div>
    </Page>
  );
}
