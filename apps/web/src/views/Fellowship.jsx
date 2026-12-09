"use client";
import React, { useState } from "react";
import Link from "next/link";
import { api } from "@/api/client";
import { COUNTRIES } from "@/lib/civic";
import { ArrowUpRight, Loader2 } from "@/components/icons";
import { FIELD, LABEL } from "@/components/landing/ContactSection";
import CtaFooter from "@/components/landing/CtaFooter";

// Applying is separate from enrolling: anyone can take the courses; the fellowship is a selected cohort.
export default function Fellowship() {
  const [status, setStatus] = useState("idle"); // idle | sending | sent | error
  const [error, setError] = useState("");

  async function onSubmit(e) {
    e.preventDefault();
    setStatus("sending");
    try {
      await api.applyForFellowship(Object.fromEntries(new FormData(e.currentTarget)));
      setStatus("sent");
    } catch (err) {
      setError(err.message || "Something went wrong. Please try again.");
      setStatus("error");
    }
  }

  return (
    <div className="bg-white font-landing">
      <header className="mx-auto flex max-w-7xl items-center px-5 py-4 md:px-8">
        <Link href="/" aria-label="Africa Civic Commons home">
          <img
            decoding="async"
            src="/media/logo-wide.png"
            alt="Africa Civic Commons"
            width={1024}
            height={495}
            className="h-14 w-32 object-contain brightness-0"
          />
        </Link>
      </header>
      <main className="mx-auto max-w-3xl px-5 pb-24 pt-12 md:px-8 md:pt-20">
        <h1 className="section-heading text-ink">Y-PEG Fellowship</h1>
        <p className="mt-6 text-lg leading-8 text-steel">
          Power to the Community is a fellowship for young people working on mining accountability and public
          financial management in Ghana, the Democratic Republic of the Congo, Zambia and Zimbabwe.
        </p>
        <p className="mt-4 text-base leading-7 text-steel">
          You don&rsquo;t need to apply to learn: every{" "}
          <Link href="/courses" className="text-forest underline underline-offset-2">
            course
          </Link>{" "}
          is open to anyone with an account. This form is only for joining the fellowship cohort. We&rsquo;ll
          contact you by email about next steps.
        </p>

        {status === "sent" ? (
          <div role="status" className="animate-rise mt-12 bg-surface px-6 py-10 md:px-10">
            <p className="text-2xl font-medium text-ink">Thanks, we&rsquo;ve received your application.</p>
            <p className="mt-2 text-base text-steel">The fellowship team will be in touch by email.</p>
          </div>
        ) : (
          <form onSubmit={onSubmit} className="mt-12 grid gap-x-10 gap-y-8 md:grid-cols-2">
            <div>
              <label htmlFor="f-name" className={LABEL}>
                Your name
              </label>
              <input id="f-name" name="name" required maxLength={120} autoComplete="name" className={FIELD} />
            </div>
            <div>
              <label htmlFor="f-email" className={LABEL}>
                Your email
              </label>
              <input id="f-email" name="email" type="email" required autoComplete="email" className={FIELD} />
            </div>
            <div>
              <label htmlFor="f-country" className={LABEL}>
                Country
              </label>
              <select id="f-country" name="country" required defaultValue="" className={FIELD}>
                <option value="" disabled>
                  Choose a country
                </option>
                {COUNTRIES.map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="f-org" className={LABEL}>
                Organisation <span className="text-steel-muted">(optional)</span>
              </label>
              <input id="f-org" name="organisation" maxLength={200} className={FIELD} />
            </div>
            <div className="md:col-span-2">
              <label htmlFor="f-motivation" className={LABEL}>
                Why do you want to join?
              </label>
              <textarea
                id="f-motivation"
                name="motivation"
                required
                maxLength={5000}
                rows={6}
                placeholder="Your work on extractives, public revenue or community accountability, and what you hope to do with the fellowship"
                className={`${FIELD} resize-y`}
              />
            </div>

            {/* Honeypot: hidden from people, bots fill it in. */}
            <input
              type="text"
              name="website"
              tabIndex={-1}
              autoComplete="off"
              aria-hidden
              className="hidden"
            />

            <div className="md:col-span-2">
              {status === "error" && (
                <p role="alert" className="mb-4 text-base text-red-700">
                  {error}
                </p>
              )}
              <button
                type="submit"
                disabled={status === "sending"}
                className="flex w-full items-center justify-center gap-2 bg-pine px-6 py-4 text-lg font-medium text-white transition-[background-color,transform] duration-150 hover:bg-pine-hover active:scale-[0.98] disabled:opacity-70 md:w-[calc(50%-1.25rem)]"
              >
                {status === "sending" ? "Sending" : "Send application"}
                {status === "sending" ? (
                  <Loader2 aria-hidden className="size-5 animate-spin" />
                ) : (
                  <ArrowUpRight aria-hidden className="size-5" />
                )}
              </button>
            </div>
          </form>
        )}
      </main>
      <CtaFooter />
    </div>
  );
}
