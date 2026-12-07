"use client";
import React, { useRef, useState } from "react";
import { useSize } from "@/hooks/use-size";
import Link from "next/link";
import { api } from "@/api/client";
import { useAuth } from "@/lib/AuthContext";
import { LANGUAGES, COUNTRIES, PILLARS, PILLAR_IMAGES } from "@/lib/civic";
import { cn } from "@/lib/utils";
import { Properties } from "@/components/app/kit";
import CertificateView from "@/components/certificates/CertificateView";
import { FormError, LogoMark } from "@/components/auth/AuthShell";
import { Image } from "@/components/ui/image";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { ArrowRight, Check, ChevronDown, Loader2 } from "@/components/icons";

const STEPS = [
  { key: "welcome", title: "Welcome" },
  { key: "name", title: "Your name" },
  { key: "place", title: "Country and language" },
  { key: "topic", title: "First topic" },
  { key: "done", title: "All set" },
];

function CountryPicker({ value, onChange }) {
  const [open, setOpen] = useState(false);
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button
          id="country"
          type="button"
          role="combobox"
          aria-expanded={open}
          aria-controls="country-options"
          className="flex h-10 w-full items-center gap-3 rounded-lg border border-input bg-transparent px-3 text-left text-sm outline-none transition-colors focus-visible:border-primary focus-visible:ring-[3px] focus-visible:ring-primary/20"
        >
          <span className={cn("flex-1", !value && "text-muted-foreground")}>
            {value || "Search for your country"}
          </span>
          <ChevronDown className="size-4 text-muted-foreground" />
        </button>
      </PopoverTrigger>
      <PopoverContent id="country-options" className="w-[--radix-popover-trigger-width] p-0" align="start">
        <Command>
          <CommandInput placeholder="Search countries…" />
          <CommandList>
            <CommandEmpty>No country found. Choose “Other”.</CommandEmpty>
            <CommandGroup>
              {COUNTRIES.map((c) => (
                <CommandItem
                  key={c}
                  value={c}
                  onSelect={() => {
                    onChange(c);
                    setOpen(false);
                  }}
                >
                  {c}
                  <Check className={cn("ml-auto size-4", value === c ? "opacity-100" : "opacity-0")} />
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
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
  const [step, setStep] = useState(0);
  const [name, setName] = useState(user?.full_name || "");
  const [country, setCountry] = useState(user?.country || "");
  const [lang, setLang] = useState(user?.preferred_language || "English");
  const [pillar, setPillar] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const key = STEPS[step].key;
  const canContinue = {
    welcome: true,
    name: name.trim().length > 1,
    place: !!country,
    topic: true,
    done: true,
  }[key];
  const firstName = name.trim().split(" ")[0];
  const destination = pillar ? `/courses?pillar=${pillar}` : "/dashboard";

  const save = async () => {
    setSaving(true);
    setError("");
    try {
      await api.updateMe({ full_name: name.trim(), country, preferred_language: lang, onboarded: true });
      setStep(STEPS.length - 1);
    } catch (e) {
      setError(e.message || "We couldn't save your profile. Check your connection and try again.");
    } finally {
      setSaving(false);
    }
  };

  const next = (e) => {
    e.preventDefault();
    if (!canContinue || saving) return;
    if (key === "done") window.location.href = destination;
    else if (key === "topic") save();
    else setStep(step + 1);
  };

  const cta = {
    welcome: "Let's begin",
    name: "Continue",
    place: "Continue",
    topic: pillar ? "Save and continue" : "Skip for now",
    done: pillar ? `Start with ${PILLARS[pillar].short}` : "Go to my dashboard",
  }[key];

  const back = step > 0 && key !== "done" && (
    <Button
      type="button"
      variant="outline"
      className="min-w-32"
      onClick={() => setStep(step - 1)}
      disabled={saving}
    >
      Back
    </Button>
  );

  return (
    <div className="flex min-h-svh flex-col text-sm">
      <header className="flex items-center justify-between gap-4 border-b px-6 py-4">
        <Link href="/" aria-label="Africa Civic Commons home">
          <LogoMark className="size-11" />
        </Link>
        <p className="text-sm text-muted-foreground">
          Step {step + 1} of {STEPS.length} · {STEPS[step].title}
        </p>
      </header>
      <div
        className="h-1 bg-border"
        role="progressbar"
        aria-label="Profile setup progress"
        aria-valuemin={1}
        aria-valuemax={STEPS.length}
        aria-valuenow={step + 1}
      >
        <div
          className="h-full bg-brand transition-[width] duration-500"
          style={{ width: `${((step + 1) / STEPS.length) * 100}%` }}
        />
      </div>

      <form onSubmit={next} className="flex flex-1 justify-center px-6 py-16">
        <div key={key} className="animate-rise w-full max-w-md">
          {key === "welcome" && (
            <>
              <div>
                <p className="text-sm font-medium text-brand">Akwaaba{firstName ? `, ${firstName}` : ""}</p>
                <h1 className="mt-2 text-3xl font-bold tracking-tight">
                  {user?.onboarded ? "Update your learning profile" : "Set up your learning profile"}
                </h1>
                <p className="mt-2 text-sm text-muted-foreground">
                  Three questions, about a minute. You can change every answer later.
                </p>
              </div>
              <ol className="mt-10 divide-y rounded-xl border">
                {[
                  ["Your name", "As it should appear on certificates"],
                  ["Country and language", "Decides which country courses you see"],
                  ["A first topic", "Optional. Where you'd like to start"],
                ].map(([t, d], i) => (
                  <li key={t} className="flex items-baseline gap-4 px-4 py-3">
                    <span className="w-4 shrink-0 tabular-nums text-muted-foreground">{i + 1}</span>
                    <span className="flex-1 font-medium">{t}</span>
                    <span className="hidden text-sm text-muted-foreground sm:block">{d}</span>
                  </li>
                ))}
              </ol>
            </>
          )}

          {key === "name" && (
            <>
              <StepTitle
                title="What name should your certificates show?"
                text="Use your full name, spelled the way you want it on an official record."
              />
              <div className="space-y-1.5">
                <Label htmlFor="name" className="text-sm">
                  Full name
                </Label>
                <Input
                  id="name"
                  autoFocus
                  autoComplete="name"
                  placeholder="e.g. Ama Serwaa Mensah"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>
              <CertificatePreview name={name.trim()} />
            </>
          )}

          {key === "place" && (
            <>
              <StepTitle
                title="Where are you learning from?"
                text="Some courses cover laws and funds that apply in one country only."
              />
              <div className="space-y-1.5">
                <Label htmlFor="country" className="text-sm">
                  Country
                </Label>
                <CountryPicker value={country} onChange={setCountry} />
              </div>
              <fieldset className="mt-5 space-y-1.5">
                <legend className="mb-1.5 text-sm font-medium">Language you learn best in</legend>
                <div
                  role="radiogroup"
                  aria-label="Language"
                  className="grid grid-cols-2 gap-1.5 sm:grid-cols-4"
                >
                  {LANGUAGES.map((l) => (
                    <button
                      key={l}
                      type="button"
                      role="radio"
                      aria-checked={lang === l}
                      onClick={() => setLang(l)}
                      className={cn(
                        "flex h-10 items-center justify-between gap-1.5 rounded-lg border px-3 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50",
                        lang === l
                          ? "border-primary bg-primary/15 text-brand"
                          : "border-input text-muted-foreground hover:bg-muted hover:text-foreground",
                      )}
                    >
                      {l}
                      {lang === l && <Check className="size-3.5" strokeWidth={2.5} />}
                    </button>
                  ))}
                </div>
              </fieldset>
            </>
          )}

          {key === "topic" && (
            <>
              <StepTitle
                title="What do you want to understand first?"
                text="Pick the topic that matters most to your community right now. You can skip this."
              />
              <div role="radiogroup" aria-label="Topic to start with" className="mt-10 space-y-2">
                {Object.entries(PILLARS).map(([k, p]) => {
                  const on = pillar === k;
                  return (
                    <button
                      key={k}
                      type="button"
                      role="radio"
                      aria-checked={on}
                      onClick={() => setPillar(on ? "" : k)}
                      className={cn(
                        "flex w-full items-center gap-3 rounded-xl border p-2 pr-3 text-left transition-colors focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50",
                        on ? "border-primary bg-primary/10" : "border-input hover:bg-muted/50",
                      )}
                    >
                      <Image src={PILLAR_IMAGES[k]} alt="" className="size-10 shrink-0 rounded-lg" />
                      <span className="min-w-0 flex-1">
                        <span className="flex items-center gap-2 font-medium">
                          <span className="size-2 shrink-0 rounded-full" style={{ background: p.color }} />
                          {p.label}
                        </span>
                        {on && (
                          <span className="mt-0.5 block text-sm leading-snug text-muted-foreground">
                            {p.description}
                          </span>
                        )}
                      </span>
                      <span
                        className={cn(
                          "grid size-4 shrink-0 place-items-center rounded-full border",
                          on ? "border-brand bg-brand text-brand-foreground" : "border-input",
                        )}
                      >
                        {on && <Check className="size-2.5" strokeWidth={3} />}
                      </span>
                    </button>
                  );
                })}
              </div>
              <FormError>{error}</FormError>
            </>
          )}

          {key === "done" && (
            <>
              <div>
                <span className="grid size-10 place-items-center rounded-full bg-primary/15 text-brand">
                  <Check className="size-5" strokeWidth={2.5} />
                </span>
                <h1 className="mt-6 text-3xl font-bold tracking-tight">You&apos;re set, {firstName}</h1>
                <p className="mt-2 text-sm text-muted-foreground">
                  Your profile is saved. You can change it any time from the account menu.
                </p>
              </div>
              <Properties
                className="mt-10 rounded-xl border px-4"
                items={[
                  ["Certificate name", name.trim()],
                  ["Country", country],
                  ["Language", lang],
                  ["Starting with", pillar ? PILLARS[pillar].label : "Your dashboard"],
                ]}
              />
            </>
          )}

          <div className="mt-9 flex flex-wrap items-center justify-between gap-3">
            {back ||
              (key === "done" && pillar ? (
                <Button asChild variant="outline" className="min-w-32">
                  <a href="/dashboard">Go to dashboard</a>
                </Button>
              ) : (
                <span />
              ))}
            <Button
              type="submit"
              disabled={!canContinue || saving}
              variant={key === "topic" && !pillar ? "outline" : "default"}
              className="min-w-32"
            >
              {saving && <Loader2 className="animate-spin" />}
              {saving ? "Saving…" : cta}
              {!saving && <ArrowRight />}
            </Button>
          </div>
        </div>
      </form>
    </div>
  );
}

function CertificatePreview({ name }) {
  const box = useRef(null);
  const size = useSize(box);
  return (
    <div aria-hidden className="mt-5 overflow-hidden rounded-xl ring-1 ring-foreground/10">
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

function StepTitle({ title, text }) {
  return (
    <div className="mb-10">
      <h1 className="text-3xl font-bold tracking-tight">{title}</h1>
      <p className="mt-2 text-sm text-muted-foreground">{text}</p>
    </div>
  );
}
