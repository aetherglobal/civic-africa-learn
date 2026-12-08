"use client";
import React from "react";
import Link from "next/link";
import { useParams, useSearchParams, useRouter } from "next/navigation";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import RichContent from "@/components/learn/RichContent";
import { toast } from "sonner";
import { api } from "@/api/client";
import { useAuth } from "@/lib/AuthContext";
import VideoPlayer from "@/components/learn/VideoPlayer";
import { Button } from "@/components/ui/button";
import { Meter, Notice, Page } from "@/components/app/kit";
import { Skeleton } from "@/components/ui/skeleton";
import { ArrowLeft, ArrowRight, Check, ChevronLeft, ChevronRight } from "@/components/icons";

export default function LessonPlayer() {
  const { id } = useParams();
  const params = useSearchParams();
  const { user } = useAuth();
  const router = useRouter();
  const qc = useQueryClient();

  const { data: course } = useQuery({ queryKey: ["course", id], queryFn: () => api.entities.Course.get(id) });
  const { data: lessons = [], isLoading } = useQuery({
    queryKey: ["lessons", id],
    queryFn: async () =>
      (await api.entities.Lesson.filter({ course_id: id }, { sort: "order", limit: 200 })).items,
  });
  const { data: enrollment, isLoading: enrLoading } = useQuery({
    queryKey: ["enrollment", id, user?.id],
    enabled: !!user,
    queryFn: async () =>
      (await api.entities.Enrollment.filter({ course_id: id, created_by_id: user.id }, { limit: 1 }))
        .items[0] || null,
  });

  const base = [
    { label: "Courses", href: "/courses" },
    { label: course?.title || "Course", href: `/courses/${id}` },
  ];
  const gate = (title, text, cta) => (
    <Page crumbs={base} width="narrow">
      <Notice
        title={title}
        action={
          <Button asChild>
            <Link href={`/courses/${id}`}>{cta}</Link>
          </Button>
        }
      >
        {text}
      </Notice>
    </Page>
  );

  if (isLoading || enrLoading) {
    return (
      <Page crumbs={base} width="narrow">
        <div className="space-y-4">
          <Skeleton className="h-4 w-32" />
          <Skeleton className="h-8 w-2/3" />
          <Skeleton className="aspect-video w-full" />
        </div>
      </Page>
    );
  }
  if (!enrollment)
    return gate(
      "Enroll to start learning",
      "Enrolling is free and saves your progress after every lesson.",
      "Go to course",
    );

  const idx = Math.max(
    0,
    lessons.findIndex((l) => l.id === params.get("lesson")),
  );
  const lesson = lessons[idx];
  if (!lesson)
    return gate(
      "Lesson not found",
      "This lesson may have moved. Pick it again from the syllabus.",
      "Back to course",
    );
  const done = new Set(enrollment.completed_lesson_ids || []);
  const unlocked = idx === 0 || done.has(lessons[idx - 1].id) || done.has(lesson.id);
  if (!unlocked)
    return gate(
      "This lesson is locked",
      "Lessons open in order. Finish the previous one to unlock this one.",
      "Back to course",
    );

  const prev = lessons[idx - 1];
  const next = lessons[idx + 1];
  const nextOpen = next && (done.has(lesson.id) || done.has(next.id));
  const complete = async () => {
    try {
      await api.completeLesson(lesson.id);
    } catch (e) {
      return toast.error(e.message);
    }
    qc.invalidateQueries({ queryKey: ["enrollment", id] });
    qc.invalidateQueries({ queryKey: ["enrollments"] });
    qc.invalidateQueries({ queryKey: ["nextLesson"] });
    if (next) router.push(`/courses/${id}/learn?lesson=${next.id}`);
    else router.push(`/courses/${id}/quiz`);
  };
  const step = (l, label, Icon) => (
    <Button
      asChild={!!l}
      variant="ghost"
      size="icon"
      className="size-7"
      disabled={!l}
      aria-label={label}
      title={label}
    >
      {l ? (
        <Link href={`/courses/${id}/learn?lesson=${l.id}`}>
          <Icon />
        </Link>
      ) : (
        <Icon />
      )}
    </Button>
  );

  return (
    <Page
      crumbs={[...base, { label: `Lesson ${idx + 1}` }]}
      width="narrow"
      actions={
        <>
          <span className="mr-1 text-xs tabular-nums text-muted-foreground">
            {idx + 1} / {lessons.length}
          </span>
          {step(prev, "Previous lesson", ChevronLeft)}
          {step(nextOpen ? next : null, "Next lesson", ChevronRight)}
        </>
      }
      bodyClassName="pb-0 md:pb-0"
    >
      <article className="space-y-8">
        <header className="animate-rise space-y-3">
          <p className="text-xs tabular-nums text-muted-foreground">
            Lesson {idx + 1} of {lessons.length}
            {lesson.duration_minutes ? ` · ${lesson.duration_minutes} min` : ""}
          </p>
          <h1 className="text-3xl font-bold tracking-tight">{lesson.title}</h1>
          <Meter total={lessons.length} done={done.size} className="max-w-[200px]" label="Course progress" />
        </header>
        {lesson.video_url && (
          <div className="overflow-hidden rounded-xs bg-brand">
            <VideoPlayer url={lesson.video_url} />
          </div>
        )}
        <RichContent markdown={lesson.content} />
      </article>

      <div className="sticky bottom-0 z-10 -mx-4 mt-12 flex items-center justify-between gap-3 border-t bg-background/95 px-4 py-3 backdrop-blur md:-mx-8 md:px-8">
        {prev ? (
          <Button asChild variant="ghost">
            <Link href={`/courses/${id}/learn?lesson=${prev.id}`}>
              <ArrowLeft /> <span className="hidden sm:inline">Previous</span>
            </Link>
          </Button>
        ) : (
          <span />
        )}
        <Button size="lg" onClick={complete}>
          <Check /> {next ? "Complete and continue" : "Complete and take the quiz"}{" "}
          <ArrowRight className="hidden sm:block" />
        </Button>
      </div>
    </Page>
  );
}
