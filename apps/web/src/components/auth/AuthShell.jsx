"use client";
import { useState } from "react";
import Link from "next/link";
import { Image } from "@/components/ui/image";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Loader2, XCircle } from "@/components/icons";

const JOURNEY = ["Account", "Verify email", "Profile"];

export const clerkMessage = (error) =>
  error?.errors?.[0]?.longMessage ||
  error?.errors?.[0]?.message ||
  error?.longMessage ||
  error?.message ||
  "Something went wrong. Please try again.";

export const TEXT_BUTTON =
  "relative rounded-sm font-medium text-brand underline underline-offset-4 outline-none after:absolute after:inset-x-0 after:-inset-y-1.5 focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:text-muted-foreground disabled:no-underline";

function Wordmark() {
  return (
    <span className="inline-flex items-center gap-2 leading-none">
      <Image
        src="/media/logo-square.png"
        alt=""
        fittingType="fit"
        originWidth={1080}
        originHeight={1080}
        className="size-6 rounded-md"
      />
      <span className="text-sm font-semibold tracking-tight">Africa Civic Commons</span>
    </span>
  );
}

export function LogoMark({ className = "" }) {
  return (
    <span className={`flex size-12 items-center justify-center rounded-full bg-brand ${className}`}>
      <Image
        src="/media/logo-square.png"
        alt=""
        fittingType="fit"
        originWidth={1080}
        originHeight={1080}
        className="size-7 rounded-full"
      />
    </span>
  );
}

export function AuthShell({ title, description, aside, children, footer, journey }) {
  return (
    <div className="flex min-h-svh flex-col bg-background text-sm text-foreground">
      <header className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 px-6 py-5 sm:px-10">
        <Link
          href="/"
          aria-label="Africa Civic Commons home"
          className="-m-2 rounded-md p-2 outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
        >
          <Wordmark />
        </Link>
        {aside && (
          <div className="min-w-0 text-right text-sm text-muted-foreground [overflow-wrap:anywhere]">
            {aside}
          </div>
        )}
      </header>
      <main
        id="main"
        className="animate-rise mx-auto flex w-full flex-1 flex-col px-6 pb-16 pt-12 sm:w-[340px] sm:px-0 sm:pt-[max(3rem,12svh)]"
      >
        {typeof journey === "number" && (
          <p className="mb-2 text-sm text-muted-foreground" aria-label="Sign-up progress">
            Step {journey + 1} of {JOURNEY.length} · {JOURNEY[journey]}
          </p>
        )}
        <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
        {description && (
          <p className="mt-2 text-sm text-muted-foreground [overflow-wrap:anywhere]">{description}</p>
        )}
        <div className="mt-6 flex flex-col gap-4">{children}</div>
      </main>
      {footer !== "" && (
        <footer className="px-6 pb-6 text-center text-xs text-muted-foreground">
          {footer ?? "By continuing, you agree to learn respectfully and keep the commons open to everyone."}
        </footer>
      )}
    </div>
  );
}

export function AuthLinks({ children }) {
  return <div className="mt-2 flex flex-col items-start gap-3 text-sm text-muted-foreground">{children}</div>;
}

export function GoogleButton({ onClick, disabled, children = "Continue with Google" }) {
  return (
    <Button type="button" variant="outline" className="w-full" onClick={onClick} disabled={disabled}>
      <svg viewBox="0 0 24 24" className="size-4" aria-hidden="true">
        <path
          fill="#4285F4"
          d="M23.5 12.27c0-.85-.08-1.67-.22-2.45H12v4.64h6.45a5.52 5.52 0 0 1-2.4 3.62v3h3.88c2.27-2.09 3.57-5.17 3.57-8.81Z"
        />
        <path
          fill="#34A853"
          d="M12 24c3.24 0 5.96-1.07 7.94-2.92l-3.88-3c-1.07.72-2.45 1.15-4.06 1.15-3.12 0-5.77-2.11-6.71-4.95H1.28v3.1A12 12 0 0 0 12 24Z"
        />
        <path fill="#FBBC05" d="M5.29 14.28a7.2 7.2 0 0 1 0-4.56v-3.1H1.28a12 12 0 0 0 0 10.76l4.01-3.1Z" />
        <path
          fill="#EA4335"
          d="M12 4.77c1.76 0 3.34.6 4.59 1.8l3.44-3.44A11.97 11.97 0 0 0 1.28 6.62l4.01 3.1C6.23 6.88 8.88 4.77 12 4.77Z"
        />
      </svg>
      {children}
    </Button>
  );
}

export function OrDivider({ children = "or" }) {
  return (
    <div className="flex items-center gap-3 text-xs text-muted-foreground">
      <span className="h-px flex-1 bg-border" />
      {children}
      <span className="h-px flex-1 bg-border" />
    </div>
  );
}

export function PasswordInput(props) {
  const [show, setShow] = useState(false);
  return (
    <div className="relative">
      <Input type={show ? "text" : "password"} className="pr-16" {...props} />
      <button
        type="button"
        onClick={() => setShow((s) => !s)}
        className="absolute right-1.5 top-1/2 h-7 -translate-y-1/2 rounded-md px-2 text-sm font-medium text-muted-foreground outline-none hover:bg-muted hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50"
        aria-label={show ? "Hide password" : "Show password"}
      >
        {show ? "Hide" : "Show"}
      </button>
    </div>
  );
}

const SLOT = "h-12 w-10 text-lg font-medium tabular-nums";

export function CodeInput({ value, onChange, onComplete }) {
  return (
    <InputOTP
      maxLength={6}
      value={value}
      onChange={onChange}
      onComplete={onComplete}
      autoFocus
      inputMode="numeric"
      autoComplete="one-time-code"
      aria-label="6-digit code"
      containerClassName="gap-4"
    >
      {[0, 3].map((start) => (
        <InputOTPGroup key={start}>
          {[start, start + 1, start + 2].map((i) => (
            <InputOTPSlot key={i} index={i} className={SLOT} />
          ))}
        </InputOTPGroup>
      ))}
    </InputOTP>
  );
}

export function FormError({ children }) {
  if (!children) return null;
  return (
    <Alert variant="destructive">
      <XCircle className="size-4" />
      <AlertDescription>{children}</AlertDescription>
    </Alert>
  );
}

export function SubmitButton({ busy, children, ...props }) {
  return (
    <Button type="submit" className="w-full" disabled={busy} {...props}>
      {busy && <Loader2 className="animate-spin" />}
      {children}
    </Button>
  );
}
