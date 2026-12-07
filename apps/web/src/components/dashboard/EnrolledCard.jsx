import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { getLessonCount } from "@/hooks/useLearner";
import { Dial, PillarTag } from "@/components/app/kit";
import { ChevronRight } from "@/components/icons";

export default function EnrolledCard({ enrollment, course }) {
  const { data: total = 0 } = useQuery({
    queryKey: ["lessonCount", course.id],
    queryFn: () => getLessonCount(course.id),
  });
  const done = enrollment.completed_lesson_ids?.length || 0;
  const finished = enrollment.status === "completed";

  return (
    <li>
      <Link
        href={finished ? `/courses/${course.id}` : `/courses/${course.id}/learn`}
        className="group flex items-center gap-3 px-4 py-3 text-sm transition-colors hover:bg-muted/50 focus-visible:bg-muted focus-visible:outline-none"
      >
        <Dial done={finished ? total || 1 : done} total={total || (finished ? 1 : 0)} />
        <span className="min-w-0 flex-1 truncate font-medium">{course.title}</span>
        <PillarTag pillar={course.pillar} className="hidden w-32 shrink-0 md:inline-flex" />
        <span className="w-12 shrink-0 text-right tabular-nums text-muted-foreground">
          {done}/{total}
        </span>
        <span className="hidden w-16 shrink-0 text-right text-brand sm:block">
          {finished ? "Done" : "Resume"}
        </span>
        <ChevronRight className="size-4 shrink-0 text-muted-foreground transition-colors group-hover:text-foreground" />
      </Link>
    </li>
  );
}
