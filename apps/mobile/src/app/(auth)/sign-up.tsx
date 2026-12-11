import { useAuth, useSignUp } from '@clerk/expo';
import { useState } from 'react';

import { AuthScreen } from '@/auth-screen';
import { Button, Input } from '@/components';
import { clerkField, clerkMessage } from '@/lib/clerk-errors';
import { notify } from '@/lib/notify';
import { codeSchema, signupSchema } from '@/lib/schemas';
import { useZodForm } from '@/lib/use-zod-form';
import { SocialButtons } from '@/social';

export default function SignUp() {
  const { signUp, fetchStatus } = useSignUp();
  const form = useZodForm(signupSchema, { email: '', password: '' });
  const codeForm = useZodForm(codeSchema, { code: '' });
  const [codeSent, setCodeSent] = useState(false);
  // Stays busy after signing in, until the root layout has loaded the profile and moves on.
  const { isSignedIn } = useAuth();
  const busy = fetchStatus === 'fetching' || !!isSignedIn;

  const create = async () => {
    const data = form.validate();
    if (!data) return;
    const { error } = await signUp.password({ emailAddress: data.email, password: data.password });
    if (error) {
      const field = clerkField(error);
      return field ? form.setError(field, clerkMessage(error)) : notify.error(clerkMessage(error));
    }
    const { error: sendError } = await signUp.verifications.sendEmailCode();
    if (sendError) return notify.error(clerkMessage(sendError));
    setCodeSent(true);
  };

  const verify = async () => {
    const data = codeForm.validate();
    if (!data) return;
    const { error } = await signUp.verifications.verifyEmailCode(data);
    if (error) return codeForm.setError('code', clerkMessage(error));
    if (signUp.status !== 'complete') {
      return notify.error('We couldn’t finish creating your account. Please try again.');
    }
    await signUp.finalize();
  };

  const resend = async () => {
    const { error } = await signUp.verifications.sendEmailCode();
    if (error) notify.error(clerkMessage(error));
    else notify.success('We’ve sent you a new code');
  };

  const changeEmail = () => {
    setCodeSent(false);
    codeForm.reset();
  };

  if (codeSent) {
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
        <Button title="Verify and continue" onPress={verify} loading={busy} />
        <Button title="Send a new code" variant="text" onPress={resend} disabled={busy} />
        <Button title="Use a different email" variant="text" onPress={changeEmail} disabled={busy} />
      </AuthScreen>
    );
  }

  return (
    <AuthScreen title="Create your account" subtitle="Start learning for free." footer={<SocialButtons />}>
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
        placeholder="Password (15+ characters)"
        secureTextEntry
        autoComplete="new-password"
        textContentType="newPassword"
      />
      <Button title="Sign up" onPress={create} loading={busy} />
    </AuthScreen>
  );
}
