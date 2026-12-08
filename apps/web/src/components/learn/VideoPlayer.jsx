import React from "react";
import { toEmbedUrl } from "@/lib/civic";
import { Video } from "@/components/icons";

export default function VideoPlayer({ url }) {
  const v = toEmbedUrl(url);
  if (!v) {
    return (
      <div className="grid aspect-video place-items-center rounded-xs bg-mist text-muted-foreground">
        <div className="text-center">
          <Video className="mx-auto mb-2 size-5 text-muted-foreground" />
          <p className="text-sm">Video for this lesson is coming soon. Read the notes below.</p>
        </div>
      </div>
    );
  }
  return (
    <div className="aspect-video overflow-hidden rounded-xs bg-brand">
      {v.type === "iframe" ? (
        <iframe
          src={v.src}
          title="Lesson video"
          className="h-full w-full"
          allow="accelerometer; autoplay; encrypted-media; picture-in-picture"
          allowFullScreen
        />
      ) : (
        <video src={v.src} controls className="h-full w-full" />
      )}
    </div>
  );
}
