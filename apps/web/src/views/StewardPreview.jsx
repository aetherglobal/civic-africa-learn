"use client";
import React from "react";
import { useParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/api/client";
import { useAuth } from "@/lib/AuthContext";
import RichContent from "@/components/learn/RichContent";
import VideoPlayer from "@/components/learn/VideoPlayer";
import { AdminsOnly } from "@/views/StewardReview";
import { Page } from "@/components/app/kit";

export default function StewardPreview() {
  const { id } = useParams();
  const { user } = useAuth();
  const { data: course } = useQuery({ queryKey: ["course", id], queryFn: () => api.entities.Course.get(id) });
  const { data: lessons = [] } = useQuery({
    queryKey: ["lessons", id],
    queryFn: async () =>
      (await api.entities.Lesson.filter({ course_id: id }, { sort: "order", limit: 200 })).items,
  });

  const crumbs = [
    { label: "Steward" },
    { label: "Review queue", href: "/steward" },
    { label: course?.title || "Preview" },
  ];
  if (user?.role !== "admin")
    return (
      <Page crumbs={crumbs}>
        <AdminsOnly />
      </Page>
    );
  return (
    <Page crumbs={crumbs} width="narrow">
      <div className="space-y-8">
        <header className="space-y-1">
          <p className="text-xs tabular-nums text-muted-foreground">Preview · {lessons.length} lessons</p>
          <h1 className="type-title">{course?.title}</h1>
          {course?.summary && (
            <p className="text-base leading-relaxed text-muted-foreground">{course.summary}</p>
          )}
        </header>
        <ol className="space-y-12">
          {lessons.map((l, i) => (
            <li key={l.id} className="space-y-5 border-t pt-6">
              <div className="space-y-1">
                <p className="text-xs tabular-nums text-muted-foreground">
                  Lesson {i + 1} of {lessons.length}
                </p>
                <h2 className="type-heading">{l.title}</h2>
              </div>
              {l.video_url && <VideoPlayer url={l.video_url} />}
              {l.audio_url && <audio controls preload="none" src={l.audio_url} className="w-full" />}
              <RichContent markdown={l.content} />
            </li>
          ))}
        </ol>
      </div>
    </Page>
  );
}
