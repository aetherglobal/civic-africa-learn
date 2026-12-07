"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSignIn } from "@clerk/nextjs";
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

export default function SignIn() {
  const { signIn, fetchStatus } = useSignIn();
  const router = useRouter();
  const [step, setStep] = useState("password");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const busy = fetchStatus === "fetching";

  const go = (next) => {
    setError("");
    setCode("");
    setStep(next);
  };

  const finish = () =>
    signIn.finalize({
      navigate: ({ session, decorateUrl }) => {
        if (session?.currentTask) return;
        const url = decorateUrl("/dashboard");
        if (url.startsWith("http")) window.location.href = url;
        else router.push(url);
      },
    });

  const after = async ({ error: err }) => {
    if (err) return setError(clerkMessage(err));
    if (signIn.status === "complete") return finish();
    if (signIn.status === "needs_client_trust" || signIn.status === "needs_second_factor") {
      const { error: sendErr } = await signIn.mfa.sendEmailCode();
      if (sendErr) return setError(clerkMessage(sendErr));
      return go("trust");
    }
    if (signIn.status === "needs_new_password") return;
    setError("We couldn't finish signing you in. Please try again.");
  };

  const google = async () => {
    setError("");
    const { error: err } = await signIn.sso({
      strategy: "oauth_google",
      redirectCallbackUrl: "/sso-callback",
      redirectUrl: "/dashboard",
    });
    if (err) setError(clerkMessage(err));
  };

  const withPassword = async (e) => {
    e.preventDefault();
    setError("");
    await after(await signIn.password({ emailAddress: email, password }));
  };

  const sendLoginCode = async () => {
    if (!email) return setError("Enter your email address first.");
    setError("");
    const { error: err } = await signIn.emailCode.sendCode({ emailAddress: email });
    if (err) return setError(clerkMessage(err));
    go("code");
  };

  const startReset = async (e) => {
    e.preventDefault();
    setError("");
    const { error: createErr } = await signIn.create({ identifier: email });
    if (createErr) return setError(clerkMessage(createErr));
    const { error: err } = await signIn.resetPasswordEmailCode.sendCode();
    if (err) return setError(clerkMessage(err));
    go("reset");
  };

  const reset = async (e) => {
    e.preventDefault();
    setError("");
    const { error: codeErr } = await signIn.resetPasswordEmailCode.verifyCode({ code });
    if (codeErr) return setError(clerkMessage(codeErr));
    await after(
      await signIn.resetPasswordEmailCode.submitPassword({ password, signOutOfOtherSessions: true }),
    );
  };

  const backToSignIn = () => {
    signIn.reset();
    go("password");
  };
  const back = (
    <AuthLinks>
      <button type="button" className={TEXT_BUTTON} onClick={backToSignIn}>
        Back to sign in
      </button>
    </AuthLinks>
  );
  const notYou = (
    <>
      {email ? `Signing in as ${email} · ` : null}
      <button type="button" className={TEXT_BUTTON} onClick={backToSignIn}>
        Not you?
      </button>
    </>
  );

  if (step === "code" || step === "trust") {
    const verify = (value = code) =>
      step === "code"
        ? signIn.emailCode.verifyCode({ code: value }).then(after)
        : signIn.mfa.verifyEmailCode({ code: value }).then(after);
    return (
      <AuthShell
        aside={notYou}
        title="Check your email"
        description={
          step === "trust"
            ? `You're signing in on a new device. Enter the 6-digit code we sent to ${email}.`
            : `Enter the 6-digit code we sent to ${email}.`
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
            Verify and sign in
          </SubmitButton>
        </form>
        <AuthLinks>
          <button
            type="button"
            className={TEXT_BUTTON}
            onClick={() => (step === "code" ? signIn.emailCode.sendCode() : signIn.mfa.sendEmailCode())}
          >
            Send a new code
          </button>
          <p>Not there? Check your spam folder.</p>
        </AuthLinks>
      </AuthShell>
    );
  }

  if (step === "forgot") {
    return (
      <AuthShell title="Reset your password" description="We'll email you a code to set a new password.">
        <form className="flex flex-col gap-4" onSubmit={startReset}>
          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
            />
          </div>
          <FormError>{error}</FormError>
          <SubmitButton busy={busy}>Send reset code</SubmitButton>
        </form>
        {back}
      </AuthShell>
    );
  }

  if (step === "reset") {
    return (
      <AuthShell
        title="Choose a new password"
        description={`Enter the code we sent to ${email} and your new password.`}
      >
        <form className="flex flex-col gap-4" onSubmit={reset}>
          <CodeInput value={code} onChange={setCode} />
          <div className="space-y-2">
            <Label htmlFor="password">New password</Label>
            <PasswordInput
              id="password"
              autoComplete="new-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
            <p className="text-xs text-muted-foreground">
              At least 15 characters. A short phrase is easiest to remember.
            </p>
          </div>
          <FormError>{error}</FormError>
          <SubmitButton busy={busy} disabled={code.length < 6 || busy}>
            Reset password and sign in
          </SubmitButton>
        </form>
        {back}
      </AuthShell>
    );
  }

  return (
    <AuthShell title="Sign in to Africa Civic Commons">
      <form className="flex flex-col gap-4" onSubmit={withPassword}>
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
            autoComplete="current-password"
            required
            placeholder="Enter your password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </div>
        <FormError>{error}</FormError>
        <SubmitButton busy={busy}>Sign in</SubmitButton>
      </form>
      <OrDivider />
      <GoogleButton onClick={google} disabled={busy} />
      <AuthLinks>
        <p>
          Forgot your password?{" "}
          <button type="button" className={TEXT_BUTTON} onClick={() => go("forgot")}>
            Reset it
          </button>
        </p>
        <p>
          Prefer a code?{" "}
          <button type="button" className={TEXT_BUTTON} onClick={sendLoginCode} disabled={busy}>
            Email me one
          </button>
        </p>
        <p>
          New here?{" "}
          <Link href="/register" className={TEXT_BUTTON}>
            Create an account
          </Link>
        </p>
      </AuthLinks>
    </AuthShell>
  );
}
