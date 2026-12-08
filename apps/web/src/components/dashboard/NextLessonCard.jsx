import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/api/client";
import { courseImage } from "@/lib/civic";
import { Meter, PillarTag } from "@/components/app/kit";
import { Image } from "@/components/ui/image";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ArrowRight } from "@/components/icons";

export default function NextLessonCard({ enrollment, course, loading }) {
  const { data, isLoading } = useQuery({
    queryKey: ["nextLesson", course?.id, enrollment?.completed_lesson_ids],
    enabled: !!course,
    queryFn: async () => {
      const { items } = await api.entities.Lesson.filter(
        { course_id: course.id },
        { sort: "order", limit: 100 },
      );
      const done = new Set(enrollment.completed_lesson_ids || []);
      return { lesson: items.find((l) => !done.has(l.id)) || null, total: items.length };
    },
  });

  if (loading || (course && isLoading)) return <Skeleton className="h-[120px] w-full rounded-xs" />;

  if (!course) {
    return (
      <div className="flex flex-col items-start justify-between gap-4 rounded-xs bg-mist p-5 sm:flex-row sm:items-center">
        <div className="space-y-1">
          <p className="text-lg font-medium">Pick your first course</p>
          <p className="max-w-md text-sm text-muted-foreground">
            Five governance topics, short video lessons, and a certificate anyone can verify.
          </p>
        </div>
        <Button asChild>
          <Link href="/courses">
            Browse courses <ArrowRight />
          </Link>
        </Button>
      </div>
    );
  }

  const { lesson, total } = data || {};
  const done = enrollment.completed_lesson_ids?.length || 0;
  const href = lesson ? `/courses/${course.id}/learn?lesson=${lesson.id}` : `/courses/${course.id}/quiz`;

  return (
    <div className="flex flex-col gap-4 rounded-xs border p-4 sm:flex-row sm:items-center sm:gap-5 sm:p-3 sm:pr-5">
      <Image
        src={courseImage(course)}
        alt=""
        className="hidden h-[92px] w-[136px] shrink-0 rounded-xs sm:block"
      />
      <div className="min-w-0 flex-1 space-y-2 py-1">
        <div className="flex min-w-0 items-center gap-2 text-sm text-muted-foreground">
          <PillarTag pillar={course.pillar} className="shrink-0" />
          <span className="text-muted-foreground">/</span>
          <span className="truncate">{course.title}</span>
        </div>
        <p className="line-clamp-2 text-lg font-semibold leading-snug sm:truncate">
          {lesson ? lesson.title : "All lessons done. Take the final quiz."}
        </p>
        <div className="flex items-center gap-3">
          <Meter total={total} done={done} className="max-w-[180px]" label="Lessons completed" />
          <span className="whitespace-nowrap text-xs tabular-nums text-muted-foreground">
            {done}/{total}
            {lesson && <> · {lesson.duration_minutes || 8} min</>}
          </span>
        </div>
      </div>
      <Button asChild className="shrink-0 self-start sm:self-auto">
        <Link href={href}>
          {lesson ? "Resume" : "Take quiz"} <ArrowRight />
        </Link>
      </Button>
    </div>
  );
}
