"use client";
import React, { useRef, useState } from "react";
import { useSize } from "@/hooks/use-size";
import { api } from "@/api/client";
import { useAuth } from "@/lib/AuthContext";
import { LANGUAGES, COUNTRIES, PILLARS, PILLAR_IMAGES } from "@/lib/civic";
import { cn } from "@/lib/utils";
import { Properties } from "@/components/app/kit";
import CertificateView from "@/components/certificates/CertificateView";
import { FormError, LogoMark } from "@/components/auth/AuthShell";
import { Image } from "@/components/ui/image";
import { Flag } from "@/components/Flag";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { ArrowRight, Check, ChevronLeft, Loader2, X } from "@/components/icons";

const STEPS = ["country", "language", "topic", "name", "done"];

// Resume at the first unanswered question. Topic is optional, so anyone without one lands there before the name.
function resumeStep(user) {
  if (!user || user.onboarded || !user.country) return 0;
  if (!user.preferred_language) return 1;
  return user.pillar ? 3 : 2;
}

const TILE =
  "flex min-h-11 w-full items-center gap-3 rounded-xs border px-4 py-2.5 text-left text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50";

function Tile({ on, onClick, children }) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={on}
      onClick={onClick}
      className={cn(TILE, on ? "border-primary bg-primary/10" : "border-input hover:bg-muted")}
    >
      {children}
      {on && <Check className="ml-auto size-4 shrink-0" strokeWidth={2.5} />}
    </button>
  );
}

function Question({ children }) {
  return <h1 className="text-2xl font-semibold tracking-tight">{children}</h1>;
}

// The guide: our logo mark with a short tip under the options, explaining why we ask.
function GuideTip({ children }) {
  return (
    <div className="mt-6 flex items-center gap-3">
      <LogoMark className="size-10 shrink-0" />
      <p
        aria-live="polite"
        className="relative rounded-xl border bg-card px-3.5 py-2.5 text-sm text-muted-foreground before:absolute before:-left-[6px] before:top-1/2 before:size-2.5 before:-translate-y-1/2 before:rotate-45 before:border-b before:border-l before:bg-card"
      >
        {children}
      </p>
    </div>
  );
}

export default function Onboarding() {
  const { user, isLoadingAuth } = useAuth();
  if (isLoadingAuth) {
    return (
      <div className="grid min-h-svh place-items-center">
        <Loader2 className="size-5 animate-spin text-muted-foreground" />
      </div>
    );
  }
  return <OnboardingForm user={user} />;
}

function OnboardingForm({ user }) {
  const { logout } = useAuth();
  const [step, setStep] = useState(() => resumeStep(user));
  const [name, setName] = useState(user?.full_name || "");
  const [country, setCountry] = useState(user?.country || "");
  const [lang, setLang] = useState(user?.preferred_language || "English");
  const [pillar, setPillar] = useState(user?.pillar || "");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const key = STEPS[step];
  const ready = { country: !!country, name: name.trim().length > 1 }[key] ?? true;
  const firstName = name.trim().split(" ")[0];
  const destination = pillar ? `/courses?pillar=${pillar}` : "/dashboard";

  const save = async () => {
    setSaving(true);
    setError("");
    try {
      await api.updateMe({
        full_name: name.trim(),
        country,
        preferred_language: lang,
        pillar: pillar || null,
        onboarded: true,
      });
      setStep(STEPS.length - 1);
    } catch (e) {
      setError(e.message || "We couldn't save your profile. Check your connection and try again.");
    } finally {
      setSaving(false);
    }
  };

  const next = (e) => {
    e.preventDefault();
    if (!ready || saving) return;
    if (key === "done") window.location.href = destination;
    else if (key === "name") save();
    else {
      // Best effort, so a returning learner resumes here. The final save resends everything.
      const answer = {
        country: { country },
        language: { preferred_language: lang },
        topic: { pillar: pillar || null },
      }[key];
      api.updateMe(answer).catch(() => {});
      setStep(step + 1);
    }
  };

  const cta = {
    country: "Continue",
    language: "Continue",
    topic: pillar ? "Continue" : "Skip for now",
    name: "Save my profile",
    done: pillar ? `Start with ${PILLARS[pillar].short}` : "Go to my dashboard",
  }[key];

  const questions = STEPS.length - 1;

  return (
    <div className="flex min-h-svh flex-col text-sm">
      <header className="mx-auto flex w-full max-w-xl items-center gap-4 px-6 pt-6">
        <AlertDialog>
          <AlertDialogTrigger
            disabled={saving}
            aria-label="Exit and log out"
            className="-m-2 rounded-xs p-2 text-muted-foreground outline-none hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50"
          >
            <X className="size-5" />
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Log out and exit setup?</AlertDialogTitle>
              <AlertDialogDescription>
                Your answers so far are saved. You can pick up where you left off next time you sign in.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel className="rounded-xs">Keep going</AlertDialogCancel>
              <AlertDialogAction className="rounded-xs" onClick={() => logout()}>
                Log out
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
        {step > 0 && key !== "done" ? (
          <button
            type="button"
            onClick={() => setStep(step - 1)}
            disabled={saving}
            aria-label="Back"
            className="-m-2 rounded-xs p-2 text-muted-foreground outline-none hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50"
          >
            <ChevronLeft className="size-5" />
          </button>
        ) : (
          <span className="block size-5" />
        )}
        <div
          className="h-2 flex-1 overflow-hidden rounded-full bg-border"
          role="progressbar"
          aria-label="Profile setup progress"
          aria-valuemin={0}
          aria-valuemax={questions}
          aria-valuenow={Math.min(step, questions)}
        >
          <div
            className="h-full rounded-full bg-brand transition-[width] duration-500"
            style={{ width: `${(Math.min(step + 1, questions) / questions) * 100}%` }}
          />
        </div>
      </header>

      <form onSubmit={next} className="mx-auto flex w-full max-w-xl flex-1 flex-col px-6 pb-8 pt-10">
        <div key={key} className="animate-rise flex-1">
          {key === "country" && (
            <>
              <Question>Where are you learning from?</Question>
              <div role="radiogroup" aria-label="Country" className="mt-6 grid gap-2 sm:grid-cols-2">
                {COUNTRIES.map((c) => (
                  <Tile key={c} on={country === c} onClick={() => setCountry(c)}>
                    <Flag country={c} />
                    {c}
                  </Tile>
                ))}
              </div>
              <GuideTip>
                {user?.onboarded
                  ? "Let's update your profile."
                  : `Akwaaba${firstName ? `, ${firstName}` : ""}!`}{" "}
                Some courses cover laws and funds for one country only.
              </GuideTip>
            </>
          )}

          {key === "language" && (
            <>
              <Question>Which language do you learn best in?</Question>
              <div role="radiogroup" aria-label="Language" className="mt-6 grid gap-2">
                {LANGUAGES.map((l) => (
                  <Tile key={l} on={lang === l} onClick={() => setLang(l)}>
                    {l}
                  </Tile>
                ))}
              </div>
              <GuideTip>
                {country === "Other" ? "Got it." : `Nice, ${country}!`} You can change this any time.
              </GuideTip>
            </>
          )}

          {key === "topic" && (
            <>
              <Question>What do you want to understand first?</Question>
              <div role="radiogroup" aria-label="Topic to start with" className="mt-6 grid gap-2">
                {Object.entries(PILLARS).map(([k, p]) => (
                  <Tile key={k} on={pillar === k} onClick={() => setPillar(pillar === k ? "" : k)}>
                    <Image src={PILLAR_IMAGES[k]} alt="" className="-my-1 -ml-2 size-9 shrink-0 rounded-xs" />
                    <span className="size-2 shrink-0 rounded-full" style={{ background: p.color }} />
                    {p.label}
                  </Tile>
                ))}
              </div>
              <GuideTip>Pick one, or skip and browse everything.</GuideTip>
            </>
          )}

          {key === "name" && (
            <>
              <Question>What name should your certificates show?</Question>
              <div className="mt-6 space-y-1.5">
                <Label htmlFor="name">Full name</Label>
                <Input
                  id="name"
                  autoFocus
                  autoComplete="name"
                  placeholder="e.g. Ama Serwaa Mensah"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>
              <GuideTip>Last one. Spell it the way you want it on an official record.</GuideTip>
              <CertificatePreview name={name.trim()} />
              <FormError className="mt-4">{error}</FormError>
            </>
          )}

          {key === "done" && (
            <>
              <Question>You&apos;re all set, {firstName}</Question>
              <Properties
                className="mt-6 rounded-xs border px-4"
                items={[
                  ["Certificate name", name.trim()],
                  ["Country", country],
                  ["Language", lang],
                  ["Starting with", pillar ? PILLARS[pillar].label : "Your dashboard"],
                ]}
              />
              <GuideTip>Here&apos;s what I saved. You can change it any time from the account menu.</GuideTip>
            </>
          )}
        </div>

        <div className="mt-10 flex flex-col gap-2">
          <Button
            type="submit"
            size="lg"
            disabled={!ready || saving}
            variant={key === "topic" && !pillar ? "outline" : "default"}
            className="w-full rounded-xs"
          >
            {saving && <Loader2 className="animate-spin" />}
            {saving ? "Saving…" : cta}
            {!saving && key === "done" && <ArrowRight />}
          </Button>
          {key === "done" && pillar && (
            <Button asChild variant="ghost" className="w-full rounded-xs">
              <a href="/dashboard">Go to dashboard instead</a>
            </Button>
          )}
        </div>
      </form>
    </div>
  );
}

function CertificatePreview({ name }) {
  const box = useRef(null);
  const size = useSize(box);
  return (
    <div aria-hidden className="mt-5 overflow-hidden rounded-xs ring-1 ring-foreground/10">
      <div ref={box} className="relative w-full" style={{ aspectRatio: "1000 / 707" }}>
        {size && (
          <div
            className="absolute left-0 top-0 origin-top-left"
            style={{ transform: `scale(${size.width / 1000})` }}
          >
            <CertificateView
              cert={{
                learner_name: name || "Your name",
                course_title: "Your first course",
                verification_code: "ACC-····-····",
              }}
            />
          </div>
        )}
      </div>
    </div>
  );
}
