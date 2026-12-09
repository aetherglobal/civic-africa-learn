"use client";
import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { api } from "@/api/client";
import { useAuth } from "@/lib/AuthContext";
import { COUNTRIES, LANGUAGES, PILLARS, courseImage } from "@/lib/civic";
import { cn } from "@/lib/utils";
import { AdminsOnly } from "@/views/StewardReview";
import { COURSE_STATUS, DeleteCourseDialog } from "@/views/AdminCourses";
import { Page } from "@/components/app/kit";
import LessonEditor from "@/components/create/LessonEditor";
import QuizEditor, { blankQuestion } from "@/components/create/QuizEditor";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ChevronDown, ChevronUp, Eye, ImageIcon, Loader2, Plus, Trash2, Upload } from "@/components/icons";

const blankLesson = () => ({ title: "", video_url: "", content: "" });
const blankModule = () => ({ title: "", description: "", lessons: [blankLesson()] });
const BLANK = {
  course: {
    title: "",
    code: "",
    pillar: "critical_minerals",
    summary: "",
    objective: "",
    cover_image: "",
    language: "English",
    status: "draft",
    is_starter: false,
    pass_mark: 70,
    scope: "general",
    country: "",
  },
  modules: [blankModule()],
  questions: [blankQuestion()],
};

function Panel({ title, description, children, className }) {
  return (
    <section className={cn("rounded-xs border bg-background", className)}>
      <header className="border-b px-4 py-3">
        <h2 className="font-medium">{title}</h2>
        {description && <p className="mt-0.5 text-sm text-muted-foreground">{description}</p>}
      </header>
      <div className="space-y-4 p-4">{children}</div>
    </section>
  );
}

function Field({ id, label, hint, children }) {
  return (
    <div className="space-y-2">
      <Label htmlFor={id}>{label}</Label>
      {children}
      {hint && <p className="text-xs text-muted-foreground">{hint}</p>}
    </div>
  );
}

function CoverPicker({ course, onChange }) {
  const [busy, setBusy] = useState(false);
  const upload = async (file) => {
    if (!file) return;
    setBusy(true);
    try {
      const { file_url } = await api.upload(file);
      onChange(file_url);
    } catch (e) {
      toast.error(`Upload failed: ${e.message}`);
    } finally {
      setBusy(false);
    }
  };
  return (
    <div className="space-y-2">
      <div className="relative aspect-[16/10] overflow-hidden rounded-xs border bg-muted">
        <img
          loading="lazy"
          decoding="async"
          src={courseImage(course)}
          alt=""
          className="size-full object-cover"
        />
        {!course.cover_image && (
          <span className="absolute left-2 top-2 rounded-xs bg-background/90 px-2 py-0.5 text-xs text-muted-foreground">
            Pillar default
          </span>
        )}
      </div>
      <div className="flex gap-2">
        <Button asChild variant="outline" size="sm" className="flex-1 cursor-pointer">
          <label>
            {busy ? <Loader2 className="animate-spin" /> : <Upload />} Upload cover
            <input
              type="file"
              accept="image/*"
              className="sr-only"
              onChange={(e) => upload(e.target.files?.[0])}
            />
          </label>
        </Button>
        {course.cover_image && (
          <Button variant="ghost" size="sm" onClick={() => onChange("")}>
            Reset
          </Button>
        )}
      </div>
    </div>
  );
}

export default function AdminCourseEditor() {
  const { id } = useParams();
  const isNew = !id;
  const { user } = useAuth();
  const router = useRouter();
  const qc = useQueryClient();
  const isAdmin = user?.role === "admin";

  const { data: loaded, isLoading } = useQuery({
    queryKey: ["adminCourse", id],
    enabled: isAdmin && !isNew,
    queryFn: () => api.adminCourses.get(id),
  });

  const saved = useMemo(
    () =>
      isNew
        ? BLANK
        : loaded && {
            ...loaded,
            course: { ...BLANK.course, ...loaded.course },
            modules: loaded.modules.length ? loaded.modules : [blankModule()],
          },
    [isNew, loaded],
  );
  const [edits, setEdits] = useState(null);
  const tree = edits ?? saved;
  const setTree = (fn) => setEdits((e) => fn(e ?? saved));
  const [busy, setBusy] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const dirty = useMemo(() => !!edits && JSON.stringify(edits) !== JSON.stringify(saved), [edits, saved]);
  useEffect(() => {
    if (!dirty) return;
    const warn = (e) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  const crumbs = [
    { label: "Steward" },
    { label: "Courses", href: "/admin/courses" },
    { label: isNew ? "New course" : tree?.course.title || "Course" },
  ];
  if (!isAdmin)
    return (
      <Page crumbs={crumbs}>
        <AdminsOnly />
      </Page>
    );
  if (!tree || (isLoading && !isNew))
    return (
      <Page crumbs={crumbs}>
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
          <Skeleton className="h-96" />
          <Skeleton className="h-72" />
        </div>
      </Page>
    );

  const { course, modules, questions } = tree;
  const setCourse = (patch) => setTree((t) => ({ ...t, course: { ...t.course, ...patch } }));
  const setModules = (fn) => setTree((t) => ({ ...t, modules: fn(t.modules) }));
  const setModule = (mi, m) => setModules((ms) => ms.map((x, i) => (i === mi ? m : x)));
  const moveModule = (mi, dir) =>
    setModules((ms) => {
      const next = [...ms];
      [next[mi], next[mi + dir]] = [next[mi + dir], next[mi]];
      return next;
    });

  const lessonCount = modules.reduce((n, m) => n + m.lessons.filter((l) => l.title.trim()).length, 0);
  const minutes = modules.reduce(
    (n, m) => n + m.lessons.reduce((k, l) => k + (l.title.trim() ? l.duration_minutes || 8 : 0), 0),
    0,
  );

  const save = async (statusOverride) => {
    const body = {
      ...tree,
      course: { ...course, ...(statusOverride && { status: statusOverride }) },
      questions: questions.filter((q) =>
        !q.question.trim()
          ? false
          : q.type === "open_ended"
            ? !!q.answer?.trim()
            : q.options.filter((o) => o.trim()).length >= 2,
      ),
    };
    if (!course.title.trim()) return toast.error("Give the course a title.");
    setBusy(true);
    try {
      const res = isNew ? await api.adminCourses.create(body) : await api.adminCourses.update(id, body);
      qc.invalidateQueries({ queryKey: ["adminCourses"] });
      qc.invalidateQueries({ queryKey: ["courses"] });
      qc.invalidateQueries({ queryKey: ["pendingCourses"] });
      toast.success(statusOverride === "published" ? "Saved and published" : "Course saved");
      if (isNew) {
        setEdits(null);
        router.replace(`/admin/courses/${res.course.id}`);
      } else {
        qc.setQueryData(["adminCourse", id], res);
        setEdits(null);
      }
    } catch (e) {
      toast.error(e.message || "Couldn't save. Your changes are still here; try again.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <Page
      crumbs={crumbs}
      bodyClassName="pb-0 md:pb-0"
      actions={
        !isNew && (
          <Button asChild variant="ghost" size="sm">
            <Link href={`/steward/preview/${id}`}>
              <Eye /> Preview
            </Link>
          </Button>
        )
      }
    >
      <div className="space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div className="min-w-0">
            <p className="text-sm text-muted-foreground">{isNew ? "New course" : "Editing course"}</p>
            <h1 className="truncate text-2xl font-semibold tracking-tight">
              {course.title.trim() || "Untitled course"}
            </h1>
          </div>
          <p className="text-sm tabular-nums text-muted-foreground">
            {modules.length} {modules.length === 1 ? "module" : "modules"} · {lessonCount}{" "}
            {lessonCount === 1 ? "lesson" : "lessons"} · ~{minutes} min
          </p>
        </div>

        <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
          <div className="min-w-0 space-y-6">
            <Panel title="Details" description="What learners see in the catalogue and on the course page.">
              <div className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_160px]">
                <Field id="c-title" label="Title">
                  <Input
                    id="c-title"
                    value={course.title}
                    onChange={(e) => setCourse({ title: e.target.value })}
                    placeholder="e.g. Who Owns Ghana’s Minerals?"
                  />
                </Field>
                <Field id="c-code" label="Code">
                  <Input
                    id="c-code"
                    value={course.code || ""}
                    onChange={(e) => setCourse({ code: e.target.value })}
                    placeholder="CM-101"
                  />
                </Field>
              </div>
              <Field id="c-summary" label="Summary" hint="One or two sentences for course cards.">
                <Textarea
                  id="c-summary"
                  rows={2}
                  value={course.summary || ""}
                  onChange={(e) => setCourse({ summary: e.target.value })}
                />
              </Field>
              <Field id="c-objective" label="What learners will be able to do">
                <Textarea
                  id="c-objective"
                  rows={3}
                  value={course.objective || ""}
                  onChange={(e) => setCourse({ objective: e.target.value })}
                />
              </Field>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field id="c-pillar" label="Pillar">
                  <Select value={course.pillar} onValueChange={(pillar) => setCourse({ pillar })}>
                    <SelectTrigger id="c-pillar">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {Object.entries(PILLARS).map(([k, p]) => (
                        <SelectItem key={k} value={k}>
                          <span className="flex items-center gap-2">
                            <span className="size-2 rounded-full" style={{ background: p.color }} />
                            {p.label}
                          </span>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </Field>
                <Field id="c-lang" label="Language">
                  <Select value={course.language} onValueChange={(language) => setCourse({ language })}>
                    <SelectTrigger id="c-lang">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {LANGUAGES.map((l) => (
                        <SelectItem key={l} value={l}>
                          {l}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </Field>
              </div>
            </Panel>

            <Panel
              title="Curriculum"
              description="Modules group lessons. Each lesson can have a video, reading notes or both. Learners keep their progress when you edit existing lessons."
            >
              {modules.map((m, mi) => (
                <div key={m.id || `new-${mi}`} className="space-y-2 rounded-xs border bg-muted/50 p-3">
                  <div className="flex items-center gap-2">
                    <span className="w-7 shrink-0 text-xs tabular-nums text-muted-foreground">M{mi + 1}</span>
                    <Input
                      value={m.title}
                      onChange={(e) => setModule(mi, { ...m, title: e.target.value })}
                      placeholder="Module title"
                      className="font-medium"
                      aria-label={`Module ${mi + 1} title`}
                    />
                    <div className="flex shrink-0">
                      <Button
                        variant="ghost"
                        size="icon"
                        disabled={mi === 0}
                        onClick={() => moveModule(mi, -1)}
                        aria-label="Move module up"
                      >
                        <ChevronUp className="size-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        disabled={mi === modules.length - 1}
                        onClick={() => moveModule(mi, 1)}
                        aria-label="Move module down"
                      >
                        <ChevronDown className="size-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        disabled={modules.length === 1}
                        onClick={() => setModules((ms) => ms.filter((_, i) => i !== mi))}
                        aria-label="Remove module"
                        className="text-muted-foreground hover:text-destructive"
                      >
                        <Trash2 className="size-4" />
                      </Button>
                    </div>
                  </div>
                  {m.lessons.map((l, li) => (
                    <LessonEditor
                      key={l.id || `new-${li}`}
                      lesson={l}
                      index={li}
                      onChange={(nl) =>
                        setModule(mi, { ...m, lessons: m.lessons.map((x, i) => (i === li ? nl : x)) })
                      }
                      onRemove={() =>
                        setModule(mi, {
                          ...m,
                          lessons: m.lessons.length > 1 ? m.lessons.filter((_, i) => i !== li) : m.lessons,
                        })
                      }
                    />
                  ))}
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setModule(mi, { ...m, lessons: [...m.lessons, blankLesson()] })}
                  >
                    <Plus /> Add lesson
                  </Button>
                </div>
              ))}
              <Button variant="outline" size="sm" onClick={() => setModules((ms) => [...ms, blankModule()])}>
                <Plus /> Add module
              </Button>
            </Panel>

            <Panel
              title="Final quiz"
              description={`Learners need ${course.pass_mark}% to earn a certificate. Open-ended answers are graded against your model answer.`}
            >
              <QuizEditor
                questions={questions.length ? questions : [blankQuestion()]}
                onChange={(qs) => setTree((t) => ({ ...t, questions: qs }))}
              />
            </Panel>
          </div>

          <aside className="space-y-6 lg:sticky lg:top-4">
            <Panel title="Publishing">
              <Field id="c-status" label="Status">
                <Select value={course.status} onValueChange={(status) => setCourse({ status })}>
                  <SelectTrigger id="c-status">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.entries(COURSE_STATUS).map(([k, s]) => (
                      <SelectItem key={k} value={k}>
                        <span className="flex items-center gap-2">
                          <span className={cn("size-1.5 rounded-full", s.dot)} /> {s.label}
                        </span>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </Field>
              {course.status === "rejected" && (
                <Field id="c-feedback" label="Feedback for the author">
                  <Textarea
                    id="c-feedback"
                    rows={3}
                    value={course.review_feedback || ""}
                    onChange={(e) => setCourse({ review_feedback: e.target.value })}
                  />
                </Field>
              )}
              <Field id="c-pass" label="Pass mark (%)">
                <Input
                  id="c-pass"
                  type="number"
                  min={0}
                  max={100}
                  value={course.pass_mark}
                  onChange={(e) =>
                    setCourse({ pass_mark: e.target.value === "" ? "" : Number(e.target.value) })
                  }
                />
              </Field>
              <label className="flex cursor-pointer items-start gap-3 rounded-xs border p-3 text-sm">
                <input
                  type="checkbox"
                  checked={course.is_starter}
                  onChange={(e) => setCourse({ is_starter: e.target.checked })}
                  className="mt-0.5 size-4 accent-[var(--primary)]"
                />
                <span>
                  <span className="font-medium">Starter course</span>
                  <span className="block text-muted-foreground">Recommended to new learners first.</span>
                </span>
              </label>
            </Panel>

            <Panel title="Cover">
              <CoverPicker course={course} onChange={(cover_image) => setCourse({ cover_image })} />
              {!course.cover_image && (
                <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                  <ImageIcon className="size-3.5" /> 16:10, at least 1200px wide.
                </p>
              )}
            </Panel>

            <Panel title="Audience">
              <Field id="c-scope" label="Who it’s for">
                <Select value={course.scope} onValueChange={(scope) => setCourse({ scope })}>
                  <SelectTrigger id="c-scope">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="general">Every country</SelectItem>
                    <SelectItem value="country_specific">One country</SelectItem>
                  </SelectContent>
                </Select>
              </Field>
              {course.scope === "country_specific" && (
                <Field
                  id="c-country"
                  label="Country"
                  hint="Only learners with full access in this country see it."
                >
                  <Select value={course.country || ""} onValueChange={(country) => setCourse({ country })}>
                    <SelectTrigger id="c-country">
                      <SelectValue placeholder="Choose a country" />
                    </SelectTrigger>
                    <SelectContent>
                      {COUNTRIES.map((c) => (
                        <SelectItem key={c} value={c}>
                          {c}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </Field>
              )}
            </Panel>

            {!isNew && (
              <Panel title="Danger zone">
                <p className="text-sm text-muted-foreground">
                  Deleting removes the course, its lessons and learner progress.
                </p>
                <Button
                  variant="outline"
                  className="w-full text-destructive hover:text-destructive"
                  onClick={() => setDeleting(true)}
                >
                  <Trash2 /> Delete course
                </Button>
              </Panel>
            )}
          </aside>
        </div>

        <div className="sticky bottom-0 z-10 -mx-4 flex items-center justify-between gap-3 border-t bg-background/95 px-4 py-3 backdrop-blur md:-mx-6 md:px-6">
          <p className="flex min-w-0 items-center gap-2 text-sm text-muted-foreground">
            <span className={cn("size-1.5 shrink-0 rounded-full", dirty ? "bg-warning" : "bg-brand")} />
            <span className="truncate">{dirty ? "Unsaved changes" : "All changes saved"}</span>
          </p>
          <div className="flex shrink-0 gap-2">
            <Button variant="ghost" asChild>
              <Link href="/admin/courses">Back</Link>
            </Button>
            {course.status !== "published" && (
              <Button variant="outline" onClick={() => save("published")} disabled={busy || !lessonCount}>
                Save &amp; publish
              </Button>
            )}
            <Button onClick={() => save()} disabled={busy || (!dirty && !isNew)}>
              {busy && <Loader2 className="animate-spin" />} {isNew ? "Create course" : "Save changes"}
            </Button>
          </div>
        </div>
      </div>

      {!isNew && (
        <DeleteCourseDialog
          course={{ ...course, id, learner_count: 0 }}
          open={deleting}
          onOpenChange={setDeleting}
          onDeleted={() => {
            setEdits(null);
            qc.invalidateQueries({ queryKey: ["adminCourses"] });
            router.replace("/admin/courses");
          }}
        />
      )}
    </Page>
  );
}
