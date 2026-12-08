import React, { useState } from "react";
import { toast } from "sonner";
import { api } from "@/api/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Trash2, Upload, Loader2 } from "@/components/icons";

export default function LessonEditor({ lesson, index, onChange, onRemove }) {
  const [uploading, setUploading] = useState(false);

  const upload = async (file) => {
    if (!file) return;
    setUploading(true);
    try {
      const { file_url } = await api.upload(file);
      onChange({ ...lesson, video_url: file_url });
    } catch (err) {
      toast.error(`Upload failed: ${err.message}`);
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-2 rounded-xs border bg-background p-3">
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
      <div className="flex items-center gap-2">
        <Input
          value={lesson.video_url || ""}
          onChange={(e) => onChange({ ...lesson, video_url: e.target.value })}
          placeholder="Video link (YouTube, Vimeo) or upload a file"
        />
        <Button asChild variant="outline" className="shrink-0 cursor-pointer">
          <label>
            {uploading ? <Loader2 className="size-4 animate-spin" /> : <Upload className="size-4" />} Upload
            <input
              type="file"
              accept="video/*"
              className="hidden"
              onChange={(e) => upload(e.target.files?.[0])}
            />
          </label>
        </Button>
      </div>
      <Textarea
        value={lesson.content || ""}
        onChange={(e) => onChange({ ...lesson, content: e.target.value })}
        placeholder="Reading content (supports markdown: ## headings, - lists, **bold**)"
        rows={5}
      />
    </div>
  );
}
