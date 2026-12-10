import { useSignIn } from '@clerk/expo';
import { useState } from 'react';

import { Body, Button, Input, Screen, Title } from '@/components';
import { SocialButtons } from '@/social';

type Mode = 'password' | 'email_code' | 'client_trust';

export default function SignIn() {
  const { signIn, errors, fetchStatus } = useSignIn();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [code, setCode] = useState('');
  const [mode, setMode] = useState<Mode>('password');
  const [codeSent, setCodeSent] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const busy = fetchStatus === 'fetching';

  const finish = async () => {
    if (signIn.status === 'complete') {
      await signIn.finalize();
    } else if (signIn.status === 'needs_client_trust') {
      await signIn.mfa.sendEmailCode();
      setMode('client_trust');
      setCodeSent(true);
    } else {
      setMessage('This account needs another sign-in step. Use the website to finish setting it up.');
    }
  };

  const submitPassword = async () => {
    setMessage(null);
    const { error } = await signIn.password({ emailAddress: email.trim(), password });
    if (error) return setMessage(error.message);
    await finish();
  };

  const sendCode = async () => {
    setMessage(null);
    const { error } = await signIn.emailCode.sendCode({ emailAddress: email.trim() });
    if (error) return setMessage(error.message);
    setMode('email_code');
    setCodeSent(true);
  };

  const verifyCode = async () => {
    setMessage(null);
    const { error } =
      mode === 'client_trust'
        ? await signIn.mfa.verifyEmailCode({ code })
        : await signIn.emailCode.verifyCode({ code });
    if (error) return setMessage(error.message);
    await finish();
  };

  const startOver = () => {
    signIn.reset();
    setMode('password');
    setCodeSent(false);
    setCode('');
    setMessage(null);
  };

  const fieldError =
    errors?.fields.identifier?.message ?? errors?.fields.password?.message ?? errors?.fields.code?.message;

  return (
    <Screen underHeader>
      <Title>Welcome back</Title>
      <Body muted>Log in to keep learning.</Body>

      {codeSent ? (
        <>
          <Body>Enter the code we emailed to {email}.</Body>
          <Input
            value={code}
            onChangeText={setCode}
            placeholder="Verification code"
            keyboardType="number-pad"
            autoComplete="one-time-code"
            textContentType="oneTimeCode"
          />
          <Button title="Verify" onPress={verifyCode} disabled={busy || !code} />
          <Button title="Start over" variant="ghost" onPress={startOver} />
        </>
      ) : (
        <>
          <SocialButtons />
          <Input
            value={email}
            onChangeText={setEmail}
            placeholder="Email"
            autoCapitalize="none"
            autoComplete="email"
            keyboardType="email-address"
            textContentType="emailAddress"
          />
          <Input
            value={password}
            onChangeText={setPassword}
            placeholder="Password"
            secureTextEntry
            autoComplete="current-password"
            textContentType="password"
          />
          <Button title="Sign in" onPress={submitPassword} disabled={busy || !email || !password} />
          <Button
            title="Email me a code instead"
            variant="ghost"
            onPress={sendCode}
            disabled={busy || !email}
          />
        </>
      )}

      {(message ?? fieldError) ? (
        <Body accessibilityRole="alert" style={{ fontWeight: '600' }}>
          {message ?? fieldError}
        </Body>
      ) : null}
    </Screen>
  );
}
