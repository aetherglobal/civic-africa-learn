import Link from "next/link";
import { PillarTag } from "@/components/app/kit";
import { courseImage } from "@/lib/civic";
import { RatingSummary } from "@/components/app/Rating";

export default function CourseCard({ course, badge }) {
  return (
    <Link
      href={`/courses/${course.id}`}
      className="group block space-y-3 rounded-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4"
    >
      <div className="relative aspect-[16/10] overflow-hidden rounded-xs bg-muted">
        <img
          loading="lazy"
          decoding="async"
          src={courseImage(course)}
          alt=""
          className="card-zoom size-full object-cover group-hover:brightness-[0.92]"
        />
        {badge && (
          <span className="absolute right-3 top-3 rounded-full bg-background px-2.5 py-0.5 text-xs font-semibold">
            {badge}
          </span>
        )}
      </div>
      <div className="space-y-1">
        <div className="flex items-center justify-between gap-3">
          <PillarTag pillar={course.pillar} />
          {course.is_starter && <span className="shrink-0 text-xs text-brand">Start here</span>}
        </div>
        <h3 className="line-clamp-2 text-lg font-semibold leading-snug underline-offset-[3px] group-hover:underline">
          {course.title}
        </h3>
        <p className="line-clamp-2 text-sm leading-relaxed text-muted-foreground">{course.summary}</p>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 pt-1 text-sm tabular-nums text-muted-foreground">
          <RatingSummary course={course} className="text-foreground" />
          <span>
            {course.duration_minutes || 30} min · {course.language || "English"}
          </span>
        </div>
      </div>
    </Link>
  );
}
