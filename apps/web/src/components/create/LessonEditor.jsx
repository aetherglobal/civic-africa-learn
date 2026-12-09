import React, { useState } from "react";
import { toast } from "sonner";
import { api } from "@/api/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Trash2, Upload, Loader2 } from "@/components/icons";

export default function LessonEditor({ lesson, index, onChange, onRemove }) {
  const [uploading, setUploading] = useState(null);

  const upload = async (field, file) => {
    if (!file) return;
    setUploading(field);
    try {
      const { file_url } = await api.upload(file);
      onChange({ ...lesson, [field]: file_url });
    } catch (err) {
      toast.error(`Upload failed: ${err.message}`);
    } finally {
      setUploading(null);
    }
  };

  const media = (field, placeholder, accept) => (
    <div className="flex items-center gap-2">
      <Input
        value={lesson[field] || ""}
        onChange={(e) => onChange({ ...lesson, [field]: e.target.value })}
        placeholder={placeholder}
        aria-label={placeholder}
      />
      <Button asChild variant="outline" className="h-10 shrink-0 cursor-pointer">
        <label>
          {uploading === field ? <Loader2 className="size-4 animate-spin" /> : <Upload className="size-4" />}{" "}
          Upload
          <input
            type="file"
            accept={accept}
            className="hidden"
            onChange={(e) => upload(field, e.target.files?.[0])}
          />
        </label>
      </Button>
    </div>
  );

  return (
    <div className="space-y-2 rounded-xs border bg-background p-4">
      <div className="flex items-center gap-2">
        <span className="w-7 shrink-0 text-center text-xs tabular-nums text-muted-foreground">
          {index + 1}
        </span>
        <Input
          value={lesson.title}
          onChange={(e) => onChange({ ...lesson, title: e.target.value })}
          placeholder="Lesson title"
        />
        <Button
          variant="ghost"
          size="icon"
          onClick={onRemove}
          aria-label="Remove lesson"
          className="text-muted-foreground hover:text-destructive"
        >
          <Trash2 className="size-4" />
        </Button>
      </div>
      {media("video_url", "Video link (YouTube, Vimeo) or upload a file", "video/*")}
      {media("audio_url", "Audio version (MP3, M4A or OGG) for low bandwidth, optional", "audio/*")}
      <Textarea
        value={lesson.content || ""}
        onChange={(e) => onChange({ ...lesson, content: e.target.value })}
        placeholder="Reading content (supports markdown: ## headings, - lists, **bold**)"
        rows={5}
      />
    </div>
  );
}
