import { useSignUp } from '@clerk/expo';
import { useState } from 'react';

import { Body, Button, Input, Screen, Title } from '@/components';
import { SocialButtons } from '@/social';

export default function SignUp() {
  const { signUp, errors, fetchStatus } = useSignUp();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [code, setCode] = useState('');
  const [codeSent, setCodeSent] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const busy = fetchStatus === 'fetching';

  const create = async () => {
    setMessage(null);
    const { error } = await signUp.password({ emailAddress: email.trim(), password });
    if (error) return setMessage(error.message);
    const { error: sendError } = await signUp.verifications.sendEmailCode();
    if (sendError) return setMessage(sendError.message);
    setCodeSent(true);
  };

  const verify = async () => {
    setMessage(null);
    const { error } = await signUp.verifications.verifyEmailCode({ code });
    if (error) return setMessage(error.message);
    if (signUp.status !== 'complete') {
      return setMessage('We couldn’t finish creating your account. Please try again.');
    }
    await signUp.finalize();
  };

  const changeEmail = () => {
    setCodeSent(false);
    setCode('');
    setMessage(null);
  };

  const fieldError =
    errors?.fields.emailAddress?.message ?? errors?.fields.password?.message ?? errors?.fields.code?.message;

  return (
    <Screen underHeader>
      {codeSent ? (
        <>
          <Title>Check your email</Title>
          <Body muted>We sent a 6-digit code to {email}.</Body>
          <Input
            value={code}
            onChangeText={setCode}
            placeholder="6-digit code"
            keyboardType="number-pad"
            autoComplete="one-time-code"
            textContentType="oneTimeCode"
            maxLength={6}
          />
          <Button title="Verify and continue" onPress={verify} disabled={busy || code.length < 6} />
          <Button title="Use a different email" variant="ghost" onPress={changeEmail} />
        </>
      ) : (
        <>
          <Title>Create your account</Title>
          <Body muted>Start learning for free.</Body>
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
            placeholder="Password (8+ characters)"
            secureTextEntry
            autoComplete="new-password"
            textContentType="newPassword"
          />
          <Button title="Sign up" onPress={create} disabled={busy || !email || password.length < 8} />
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
