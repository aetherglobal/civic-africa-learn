"use client";
import React, { useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { api } from "@/api/client";
import { useAuth } from "@/lib/AuthContext";
import { isFullAccess } from "@/lib/civic";
import { Button } from "@/components/ui/button";
import { Meter, Notice, Page } from "@/components/app/kit";
import { cn } from "@/lib/utils";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { Award, Check, Loader2, RotateCcw, X } from "@/components/icons";

export default function QuizPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const router = useRouter();
  const qc = useQueryClient();
  const [answers, setAnswers] = useState({});
  const [result, setResult] = useState(null);
  const [busy, setBusy] = useState(false);
  const [seed, setSeed] = useState(0);

  const { data: course } = useQuery({ queryKey: ["course", id], queryFn: () => api.entities.Course.get(id) });
  const { data: lessons = [], isLoading: lessonsLoading } = useQuery({
    queryKey: ["lessons", id],
    queryFn: async () => (await api.entities.Lesson.filter({ course_id: id }, { limit: 200 })).items,
  });
  const { data: enrollment, isLoading: enrLoading } = useQuery({
    queryKey: ["enrollment", id, user?.id],
    enabled: !!user,
    queryFn: async () =>
      (await api.entities.Enrollment.filter({ course_id: id, created_by_id: user.id }, { limit: 1 }))
        .items[0] || null,
  });

  const done = enrollment?.completed_lesson_ids?.length || 0;
  const ready = isFullAccess(user) && !!enrollment && done >= lessons.length;
  const {
    data: attempt,
    isLoading: attemptLoading,
    error: attemptError,
  } = useQuery({
    queryKey: ["quizAttempt", id, seed],
    enabled: ready,
    queryFn: () => api.startQuiz(id),
    staleTime: Infinity,
    gcTime: 0,
    retry: false,
    refetchOnWindowFocus: false,
  });

  const crumbs = [
    { label: "Courses", href: "/courses" },
    { label: course?.title || "Course", href: `/courses/${id}` },
    { label: "Final quiz" },
  ];
  const back = (
    <Button asChild>
      <Link href={`/courses/${id}`}>Back to course</Link>
    </Button>
  );

  if (lessonsLoading || enrLoading || (ready && attemptLoading)) {
    return (
      <Page crumbs={crumbs} width="narrow">
        <div className="space-y-4">
          <Skeleton className="h-7 w-1/2" />
          <Skeleton className="h-40 w-full" />
        </div>
      </Page>
    );
  }

  if (!isFullAccess(user)) {
    return (
      <Page crumbs={crumbs} width="narrow">
        <Notice title="Full access needed" action={back}>
          Quizzes and certificates come with full access. Ask a steward to upgrade your account to take the
          final quiz.
        </Notice>
      </Page>
    );
  }

  if (!ready || attemptError) {
    return (
      <Page crumbs={crumbs} width="narrow">
        <Notice
          title={
            attemptError?.status === 429
              ? "Take a short break"
              : attemptError
                ? "The quiz couldn't load"
                : "Finish every lesson first"
          }
          action={back}
        >
          {attemptError ? attemptError.message : "The final quiz unlocks once all lessons are complete."}
        </Notice>
      </Page>
    );
  }

  const attemptQs = attempt.questions;
  const passMark = attempt.pass_mark;

  const submit = async () => {
    setBusy(true);
    try {
      const res = await api.submitQuiz(
        attempt.id,
        attemptQs.map((_, i) => answers[i] ?? null),
      );
      setResult(res);
      if (res.passed) {
        qc.invalidateQueries({ queryKey: ["certificates"] });
        qc.invalidateQueries({ queryKey: ["cert"] });
      }
    } catch (e) {
      // 409: the server already graded this attempt (e.g. the first response was lost), so show that result.
      const saved = e.status === 409 ? await recover().catch(() => null) : null;
      if (saved) setResult(saved);
      else toast.error(e.message);
    } finally {
      setBusy(false);
    }
  };

  const recover = async () => {
    const row = await api.entities.QuizAttempt.get(attempt.id);
    if (!row.submitted_date) return null;
    const cert = row.passed
      ? (await api.entities.Certificate.filter({ course_id: id, created_by_id: user.id }, { limit: 1 }))
          .items[0]
      : null;
    return { ...row, pass_mark: passMark, pool_size: attempt.pool_size, certificate_id: cert?.id ?? null };
  };

  const retake = () => {
    setAnswers({});
    setResult(null);
    setSeed((s) => s + 1);
    window.scrollTo({ top: 0 });
  };

  if (result) {
    return (
      <Page crumbs={crumbs} width="narrow">
        <div className="space-y-10">
          <section className="animate-rise space-y-4">
            <p className={cn("text-xs tabular-nums", result.passed ? "text-brand" : "text-muted-foreground")}>
              {result.passed ? "Passed" : "Not passed"} · pass mark {passMark}%
            </p>
            <div className="flex items-end gap-4">
              <span className="text-[56px] font-medium tabular-nums leading-none tracking-tight">
                {result.score}%
              </span>
              <span className="pb-1.5 text-sm text-muted-foreground">
                {result.correct} of {result.total} correct
              </span>
            </div>
            <Meter total={result.total} done={result.correct} className="max-w-sm" label="Correct answers" />
            <h1 className="text-2xl font-semibold tracking-tight">
              {result.passed
                ? "You passed. Your certificate is ready."
                : "Not quite yet. Review the lessons, then try again in 10 minutes."}
            </h1>
            <p className="text-sm text-muted-foreground">
              You answered {result.total} of {result.pool_size} questions, shuffled for this attempt.
            </p>
            <div className="flex flex-wrap gap-2 pt-1">
              {result.passed ? (
                <Button size="lg" onClick={() => router.push(`/certificates/${result.certificate_id}`)}>
                  <Award /> View my certificate
                </Button>
              ) : (
                <>
                  <Button size="lg" onClick={retake}>
                    <RotateCcw /> Retake quiz
                  </Button>
                  <Button asChild size="lg" variant="outline">
                    <Link href={`/courses/${id}`}>Review lessons</Link>
                  </Button>
                </>
              )}
            </div>
          </section>
          <section className="space-y-2">
            <h2 className="text-lg font-medium">Your answers</h2>
            <ol className="divide-y border-t">
              {result.breakdown.map((b, i) => (
                <li key={i} className="flex gap-3 py-4">
                  <span
                    className={cn(
                      "mt-0.5 grid size-4 shrink-0 place-items-center rounded-full",
                      b.correct ? "bg-brand text-brand-foreground" : "bg-destructive text-white",
                    )}
                    aria-label={b.correct ? "Correct" : "Incorrect"}
                  >
                    {b.correct ? (
                      <Check className="size-3" strokeWidth={2.5} />
                    ) : (
                      <X className="size-3" strokeWidth={2.5} />
                    )}
                  </span>
                  <div className="min-w-0 space-y-1 text-sm">
                    <p className="font-medium">{b.question}</p>
                    {b.type === "open_ended" ? (
                      <>
                        <p className="text-sm">Your answer: {b.given || "—"}</p>
                        {b.answer && (
                          <p className="text-sm text-muted-foreground">Model answer: {b.answer}</p>
                        )}
                        {b.feedback && <p className="text-sm text-muted-foreground">{b.feedback}</p>}
                      </>
                    ) : (
                      b.answer && (
                        <p className="text-sm text-muted-foreground">
                          Answer: <span className="text-foreground">{b.answer}</span>
                        </p>
                      )
                    )}
                    {b.explanation && (
                      <p className="border-l-2 pl-3 text-sm text-muted-foreground">{b.explanation}</p>
                    )}
                  </div>
                </li>
              ))}
            </ol>
          </section>
        </div>
      </Page>
    );
  }

  const answered = Object.values(answers).filter((a) => a !== undefined && a !== "").length;
  return (
    <Page crumbs={crumbs} width="narrow" bodyClassName="pb-0 md:pb-0">
      <div className="space-y-8">
        <header className="animate-rise space-y-1">
          <h1 className="text-3xl font-bold tracking-tight">{attempt.title || "Final quiz"}</h1>
          <p className="text-sm text-muted-foreground">
            {attemptQs.length} questions, shuffled for this attempt. Score {passMark}% or more to earn your
            certificate.
          </p>
        </header>
        <ol className="space-y-10">
          {attemptQs.map((q, i) => (
            <li key={i} className="space-y-3">
              <p className="flex gap-3 text-base font-semibold leading-snug">
                <span className="w-6 shrink-0 pt-px text-sm font-normal tabular-nums text-muted-foreground">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span>{q.question}</span>
              </p>
              <div className="pl-9">
                {q.type === "open_ended" ? (
                  <Textarea
                    value={answers[i] || ""}
                    onChange={(e) => setAnswers({ ...answers, [i]: e.target.value })}
                    placeholder="Answer in your own words"
                    rows={4}
                    aria-label={`Answer to question ${i + 1}`}
                  />
                ) : (
                  <RadioGroup
                    value={answers[i] === undefined ? "" : String(answers[i])}
                    onValueChange={(v) => setAnswers({ ...answers, [i]: Number(v) })}
                    className="gap-1"
                    aria-label={`Question ${i + 1}`}
                  >
                    {(q.options || []).map((o, oi) => {
                      const on = answers[i] === oi;
                      return (
                        <Label
                          key={oi}
                          htmlFor={`q${i}-o${oi}`}
                          className={cn(
                            "flex min-h-10 cursor-pointer items-center gap-3 rounded-xs border px-3 py-2.5 text-sm font-normal leading-snug transition-colors hover:bg-muted has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring",
                            on && "border-primary bg-primary/10 hover:bg-primary/15",
                          )}
                        >
                          <RadioGroupItem id={`q${i}-o${oi}`} value={String(oi)} className="sr-only" />
                          <span
                            className={cn(
                              "grid size-5 shrink-0 place-items-center rounded-full border text-xs tabular-nums",
                              on ? "border-brand bg-brand text-brand-foreground" : "text-muted-foreground",
                            )}
                          >
                            {String.fromCharCode(65 + oi)}
                          </span>
                          {o}
                        </Label>
                      );
                    })}
                  </RadioGroup>
                )}
              </div>
            </li>
          ))}
        </ol>
      </div>
      <div className="sticky bottom-0 z-10 -mx-4 mt-12 flex items-center gap-4 border-t bg-background/95 px-4 py-3 backdrop-blur md:-mx-8 md:px-8">
        <div className="min-w-0 flex-1 space-y-1.5">
          <p className="text-xs tabular-nums text-muted-foreground">
            {answered}/{attemptQs.length} answered
          </p>
          <Meter
            total={attemptQs.length}
            done={answered}
            className="max-w-[200px]"
            label="Questions answered"
          />
        </div>
        <Button size="lg" onClick={submit} disabled={answered < attemptQs.length || busy}>
          {busy && <Loader2 className="animate-spin" />}
          {busy ? "Grading…" : "Submit answers"}
        </Button>
      </div>
    </Page>
  );
}
