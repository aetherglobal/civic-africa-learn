"use client";
import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/api/client";
import { useAuth } from "@/lib/AuthContext";
import { PILLARS, COUNTRIES } from "@/lib/civic";
import { Button } from "@/components/ui/button";
import { List, Page, PageTitle, PillarTag, Section } from "@/components/app/kit";
import { cn } from "@/lib/utils";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import LessonEditor from "@/components/create/LessonEditor";
import QuizEditor, { blankQuestion } from "@/components/create/QuizEditor";
import { Loader2, Plus, Trash2 } from "@/components/icons";
import { toast } from "sonner";

const blankLesson = () => ({ title: "", video_url: "", content: "" });
const blankModule = () => ({ title: "", lessons: [blankLesson()] });

const STATUS = {
  draft: ["border border-subtle", "Draft"],
  pending_review: ["bg-warning", "In review"],
  published: ["bg-brand", "Published"],
  rejected: ["bg-destructive", "Changes requested"],
};
function StatusLabel({ s }) {
  const [dot, label] = STATUS[s] || ["border border-subtle", s.replace("_", " ")];
  return (
    <span className="inline-flex shrink-0 items-center gap-1.5 text-sm text-muted-foreground">
      <span className={cn("size-1.5 rounded-full", dot)} /> {label}
    </span>
  );
}

function FormSection({ title, description, children }) {
  return (
    <section className="grid gap-4 border-t py-8 lg:grid-cols-[220px_minmax(0,1fr)] lg:gap-12">
      <div className="space-y-1">
        <h2 className="text-lg font-medium">{title}</h2>
        {description && <p className="text-sm leading-relaxed text-muted-foreground">{description}</p>}
      </div>
      <div className="min-w-0 space-y-4">{children}</div>
    </section>
  );
}

export default function CreateCourse() {
  const { user } = useAuth();
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [pillar, setPillar] = useState("subnational_governance");
  const [summary, setSummary] = useState("");
  const [modules, setModules] = useState([blankModule()]);
  const [questions, setQuestions] = useState([blankQuestion()]);
  const [scope, setScope] = useState("general");
  const [country, setCountry] = useState(COUNTRIES[0]);
  const [busy, setBusy] = useState(false);

  const { data: mine = [], refetch } = useQuery({
    queryKey: ["myCourses", user?.id],
    enabled: !!user,
    queryFn: async () =>
      (await api.entities.Course.filter({ created_by_id: user.id }, { sort: "-created_date", limit: 50 }))
        .items,
  });

  const setModule = (mi, m) => setModules(modules.map((x, i) => (i === mi ? m : x)));

  const submit = async () => {
    const validMods = modules.filter((m) => m.title.trim() && m.lessons.some((l) => l.title.trim()));
    if (!title.trim() || validMods.length === 0) {
      toast.error("Add a course title and at least one module with a lesson.");
      return;
    }
    setBusy(true);
    try {
      const course = await api.entities.Course.create({
        title,
        pillar,
        summary,
        objective: summary,
        status: "pending_review",
        language: "English",
        duration_minutes: 30,
        pass_mark: 70,
        scope,
        country: scope === "country_specific" ? country : "",
      });
      let order = 1;
      for (let mi = 0; mi < validMods.length; mi++) {
        const m = await api.entities.Module.create({
          course_id: course.id,
          title: validMods[mi].title,
          order: mi + 1,
        });
        const ls = validMods[mi].lessons
          .filter((l) => l.title.trim())
          .map((l) => ({ ...l, course_id: course.id, module_id: m.id, order: order++ }));
        await api.entities.Lesson.bulkCreate(ls);
      }
      const qs = questions.filter((q) => {
        if (!q.question.trim()) return false;
        if (q.type === "open_ended") return !!q.answer?.trim();
        return q.options.filter((o) => o.trim()).length >= 2;
      });
      if (qs.length)
        await api.entities.Quiz.create({ course_id: course.id, title: `${title} Final Quiz`, questions: qs });
      toast.success("Submitted for steward review");
      setTitle("");
      setSummary("");
      setModules([blankModule()]);
      setQuestions([blankQuestion()]);
      setScope("general");
      setCountry(COUNTRIES[0]);
      refetch();
    } catch (e) {
      toast.error(e.message || "Couldn't submit the course. Your work is still here; try again.");
    } finally {
      setBusy(false);
    }
  };

  const lessonCount = modules.reduce((n, m) => n + m.lessons.filter((l) => l.title.trim()).length, 0);

  return (
    <Page crumbs={[{ label: "Create a course" }]} bodyClassName="pb-0 md:pb-0">
      <div className="space-y-8">
        <PageTitle
          title="Create a course"
          description="Share what you know. A steward reviews every course before it goes live, and you'll see their feedback here."
        />

        {mine.length > 0 && (
          <Section title="Your submissions" count={mine.length}>
            <List>
              {mine.map((c) => (
                <li key={c.id} className="flex flex-wrap items-center gap-x-4 gap-y-1 px-3 py-2.5">
                  <span className="min-w-0 flex-1 truncate text-sm font-medium">{c.title}</span>
                  <PillarTag pillar={c.pillar} className="hidden w-32 md:inline-flex" />
                  <StatusLabel s={c.status} />
                  {c.status === "rejected" && c.review_feedback && (
                    <p className="w-full border-l-2 border-destructive pl-3 text-sm text-muted-foreground">
                      <span className="font-medium text-foreground">Steward feedback:</span>{" "}
                      {c.review_feedback}
                    </p>
                  )}
                </li>
              ))}
            </List>
          </Section>
        )}

        <div>
          <FormSection title="Course details" description="What learners see in the catalog.">
            <div className="space-y-2">
              <Label htmlFor="course-title">Title</Label>
              <Input
                id="course-title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Tracking your district's mineral royalties"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="course-summary">Summary</Label>
              <Textarea
                id="course-summary"
                value={summary}
                onChange={(e) => setSummary(e.target.value)}
                placeholder="What will learners be able to do after this course?"
                rows={3}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="course-pillar">Pillar</Label>
              <Select value={pillar} onValueChange={setPillar}>
                <SelectTrigger id="course-pillar">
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
            </div>
          </FormSection>

          <FormSection
            title="Audience"
            description="Country-specific courses are only shown to learners with full access."
          >
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="course-scope">Who it's for</Label>
                <Select value={scope} onValueChange={setScope}>
                  <SelectTrigger id="course-scope">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="general">Every country</SelectItem>
                    <SelectItem value="country_specific">One country</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label
                  htmlFor="course-country"
                  className={cn(scope !== "country_specific" && "text-muted-foreground")}
                >
                  Country
                </Label>
                <Select value={country} onValueChange={setCountry} disabled={scope !== "country_specific"}>
                  <SelectTrigger id="course-country">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {COUNTRIES.map((c) => (
                      <SelectItem key={c} value={c}>
                        {c}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </FormSection>

          <FormSection
            title="Modules and lessons"
            description="Group lessons into modules. Each lesson can have a video, reading notes, or both."
          >
            {modules.map((m, mi) => (
              <div key={mi} className="space-y-2 rounded-xl border bg-muted/50 p-3">
                <div className="flex items-center gap-2">
                  <span className="w-7 shrink-0 text-xs tabular-nums text-muted-foreground">M{mi + 1}</span>
                  <Input
                    value={m.title}
                    onChange={(e) => setModule(mi, { ...m, title: e.target.value })}
                    placeholder="Module title"
                    className="font-medium"
                    aria-label={`Module ${mi + 1} title`}
                  />
                  {modules.length > 1 && (
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => setModules(modules.filter((_, i) => i !== mi))}
                      aria-label="Remove module"
                      className="shrink-0 text-muted-foreground hover:text-destructive"
                    >
                      <Trash2 className="size-4" />
                    </Button>
                  )}
                </div>
                {m.lessons.map((l, li) => (
                  <LessonEditor
                    key={li}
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
                  <Plus className="size-4" /> Add lesson
                </Button>
              </div>
            ))}
            <Button variant="outline" size="sm" onClick={() => setModules([...modules, blankModule()])}>
              <Plus className="size-4" /> Add module
            </Button>
          </FormSection>

          <FormSection
            title="Final quiz"
            description="Learners need the pass mark (70%) to earn a certificate. Open-ended answers are graded against your model answer."
          >
            <QuizEditor questions={questions} onChange={setQuestions} />
          </FormSection>
        </div>

        <div className="sticky bottom-0 z-10 -mx-4 flex items-center justify-between gap-4 border-t bg-background/95 px-4 py-3 backdrop-blur md:-mx-8 md:px-8">
          <p className="min-w-0 truncate text-sm text-muted-foreground">
            <span className="font-semibold text-foreground">{title.trim() || "Untitled course"}</span>
            <span className="text-xs tabular-nums">
              {" "}
              · {modules.length} {modules.length === 1 ? "module" : "modules"} · {lessonCount}{" "}
              {lessonCount === 1 ? "lesson" : "lessons"}
            </span>
          </p>
          <Button size="lg" onClick={submit} disabled={busy} className="shrink-0">
            {busy && <Loader2 className="size-4 animate-spin" />}
            {busy ? "Submitting…" : "Submit for review"}
          </Button>
        </div>
      </div>
    </Page>
  );
}
