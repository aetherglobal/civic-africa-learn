import { useAuth, useSignIn } from '@clerk/expo';
import { useState } from 'react';

import { AuthScreen } from '@/auth-screen';
import { Button, Input } from '@/components';
import { clerkField, clerkMessage } from '@/lib/clerk-errors';
import { notify } from '@/lib/notify';
import { codeSchema, emailSchema, loginSchema } from '@/lib/schemas';
import { useZodForm } from '@/lib/use-zod-form';
import { SocialButtons } from '@/social';

type Mode = 'password' | 'email_code' | 'client_trust';

export default function SignIn() {
  const { signIn, fetchStatus } = useSignIn();
  const form = useZodForm(loginSchema, { email: '', password: '' });
  const codeForm = useZodForm(codeSchema, { code: '' });
  const [mode, setMode] = useState<Mode>('password');
  // Stays busy after signing in, until the root layout has loaded the profile and moves on.
  const { isSignedIn } = useAuth();
  const busy = fetchStatus === 'fetching' || !!isSignedIn;

  const fail = (error: unknown) => {
    const field = clerkField(error);
    if (field) form.setError(field, clerkMessage(error));
    else notify.error(clerkMessage(error));
  };

  const finish = async () => {
    if (signIn.status === 'complete') {
      await signIn.finalize();
    } else if (signIn.status === 'needs_client_trust') {
      const { error } = await signIn.mfa.sendEmailCode();
      if (error) return notify.error(clerkMessage(error));
      setMode('client_trust');
    } else {
      notify.error('This account needs another sign-in step. Use the website to finish setting it up.');
    }
  };

  const submitPassword = async () => {
    const data = form.validate();
    if (!data) return;
    const { error } = await signIn.password({ emailAddress: data.email, password: data.password });
    if (error) return fail(error);
    await finish();
  };

  const sendCode = async () => {
    const data = form.validate(emailSchema);
    if (!data) return;
    const { error } = await signIn.emailCode.sendCode({ emailAddress: data.email });
    if (error) return fail(error);
    setMode('email_code');
  };

  const verifyCode = async () => {
    const data = codeForm.validate();
    if (!data) return;
    const { error } =
      mode === 'client_trust'
        ? await signIn.mfa.verifyEmailCode(data)
        : await signIn.emailCode.verifyCode(data);
    if (error) return codeForm.setError('code', clerkMessage(error));
    await finish();
  };

  const resend = async () => {
    const { error } =
      mode === 'client_trust' ? await signIn.mfa.sendEmailCode() : await signIn.emailCode.sendCode();
    if (error) notify.error(clerkMessage(error));
    else notify.success('We’ve sent you a new code');
  };

  const startOver = () => {
    signIn.reset();
    setMode('password');
    codeForm.reset();
  };

  if (mode !== 'password') {
    return (
      <AuthScreen
        title="Check your email"
        subtitle={`We sent a 6-digit code to ${form.values.email.trim()}.`}
      >
        <Input
          {...codeForm.field('code')}
          placeholder="6-digit code"
          keyboardType="number-pad"
          autoComplete="one-time-code"
          textContentType="oneTimeCode"
          maxLength={6}
        />
        <Button title="Verify" onPress={verifyCode} loading={busy} />
        <Button title="Send a new code" variant="text" onPress={resend} disabled={busy} />
        <Button title="Start over" variant="text" onPress={startOver} disabled={busy} />
      </AuthScreen>
    );
  }

  return (
    <AuthScreen title="Welcome back" subtitle="Log in to keep learning." footer={<SocialButtons />}>
      <Input
        {...form.field('email')}
        placeholder="Email"
        autoCapitalize="none"
        autoCorrect={false}
        autoComplete="email"
        keyboardType="email-address"
        textContentType="emailAddress"
      />
      <Input
        {...form.field('password')}
        placeholder="Password"
        secureTextEntry
        autoComplete="current-password"
        textContentType="password"
      />
      <Button title="Sign in" onPress={submitPassword} loading={busy} />
      <Button title="Email me a code instead" variant="text" onPress={sendCode} disabled={busy} />
    </AuthScreen>
  );
}
