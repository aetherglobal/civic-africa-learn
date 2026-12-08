"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSignUp } from "@clerk/nextjs";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  AuthLinks,
  AuthShell,
  TEXT_BUTTON,
  clerkMessage,
  CodeInput,
  FormError,
  GoogleButton,
  OrDivider,
  PasswordInput,
  SubmitButton,
} from "@/components/auth/AuthShell";
import { Check } from "@/components/icons";

const PERKS = [
  "Free courses on minerals, money and local government",
  "Lessons in English, Twi, Ewe and more",
  "Certificates anyone can verify",
];

export default function SignUp() {
  const { signUp, fetchStatus } = useSignUp();
  const router = useRouter();
  const [step, setStep] = useState("details");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const busy = fetchStatus === "fetching";

  const google = async () => {
    setError("");
    const { error: err } = await signUp.sso({
      strategy: "oauth_google",
      redirectCallbackUrl: "/sso-callback",
      redirectUrl: "/onboarding",
    });
    if (err) setError(clerkMessage(err));
  };

  const create = async (e) => {
    e.preventDefault();
    setError("");
    const { error: err } = await signUp.password({ emailAddress: email, password });
    if (err) return setError(clerkMessage(err));
    const { error: sendErr } = await signUp.verifications.sendEmailCode();
    if (sendErr) return setError(clerkMessage(sendErr));
    setStep("verify");
  };

  const verify = async (value = code) => {
    setError("");
    const { error: err } = await signUp.verifications.verifyEmailCode({ code: value });
    if (err) return setError(clerkMessage(err));
    if (signUp.status !== "complete")
      return setError("We couldn't finish creating your account. Please try again.");
    await signUp.finalize({
      navigate: ({ session, decorateUrl }) => {
        if (session?.currentTask) return;
        const url = decorateUrl("/onboarding");
        if (url.startsWith("http")) window.location.href = url;
        else router.push(url);
      },
    });
  };

  const changeEmail = () => {
    setCode("");
    setError("");
    setStep("details");
  };

  if (step === "verify") {
    return (
      <AuthShell
        journey={1}
        title="Check your email"
        description={
          <>
            We sent a 6-digit code to <strong className="font-medium text-foreground">{email}</strong>.
          </>
        }
      >
        <form
          className="flex flex-col gap-4"
          onSubmit={(e) => {
            e.preventDefault();
            verify();
          }}
        >
          <CodeInput value={code} onChange={setCode} onComplete={verify} />
          <FormError>{error}</FormError>
          <SubmitButton busy={busy} disabled={code.length < 6 || busy}>
            Verify and continue
          </SubmitButton>
        </form>
        <AuthLinks>
          <button type="button" className={TEXT_BUTTON} onClick={() => signUp.verifications.sendEmailCode()}>
            Send a new code
          </button>
          <button type="button" className={TEXT_BUTTON} onClick={changeEmail}>
            Use a different email
          </button>
          <p>Not there? Check your spam folder.</p>
        </AuthLinks>
      </AuthShell>
    );
  }

  return (
    <AuthShell journey={0} title="Join the commons" description="Free forever. Takes about a minute.">
      <ul className="flex flex-col gap-1 text-sm text-muted-foreground">
        {PERKS.map((p) => (
          <li key={p} className="flex items-center gap-2">
            <Check className="size-4 text-brand" /> {p}
          </li>
        ))}
      </ul>
      <form className="flex flex-col gap-4" onSubmit={create}>
        <div className="space-y-2">
          <Label htmlFor="email">Email</Label>
          <Input
            id="email"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="name@example.com"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="password">Password</Label>
          <PasswordInput
            id="password"
            autoComplete="new-password"
            required
            minLength={15}
            maxLength={72}
            placeholder="At least 15 characters"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          <p className="text-sm text-muted-foreground">A short phrase is easiest to remember.</p>
        </div>
        <FormError>{error}</FormError>
        <div id="clerk-captcha" />
        <SubmitButton busy={busy}>Create account</SubmitButton>
      </form>
      <OrDivider />
      <GoogleButton onClick={google} disabled={busy}>
        Sign up with Google
      </GoogleButton>
      <AuthLinks>
        <p>
          Already a member?{" "}
          <Link href="/login" className={TEXT_BUTTON}>
            Sign in
          </Link>
        </p>
      </AuthLinks>
    </AuthShell>
  );
}
