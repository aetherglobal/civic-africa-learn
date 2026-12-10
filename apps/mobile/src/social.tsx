import { useSSO } from '@clerk/expo/experimental';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Body } from '@/components';
import { Icon } from '@/icons';
import { font, useColors } from '@/theme';

const providers = [
  { strategy: 'oauth_google', icon: 'google', label: 'Continue with Google' },
  { strategy: 'oauth_apple', icon: 'apple', label: 'Continue with Apple' },
] as const;

// Google and Apple buttons plus an "or" divider. A successful flow activates the session,
// and the root navigator then swaps to the tabs, so there is nothing to do on success.
export function SocialButtons() {
  const c = useColors();
  const { startSSOFlow } = useSSO();
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const start = async (strategy: (typeof providers)[number]['strategy']) => {
    setMessage(null);
    setBusy(true);
    try {
      const { createdSessionId, authSessionResult } = await startSSOFlow({ strategy });
      if (!createdSessionId && authSessionResult?.type === 'success') {
        setMessage('We couldn’t finish signing you in. Please try again or use email.');
      }
    } catch (e) {
      setMessage(e instanceof Error ? e.message : 'Sign-in failed. Please try again.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      {providers.map((p) => (
        <Pressable
          key={p.strategy}
          accessibilityRole="button"
          onPress={() => start(p.strategy)}
          disabled={busy}
          style={({ pressed }) => [
            styles.button,
            { borderColor: c.border, backgroundColor: c.background, opacity: busy ? 0.5 : pressed ? 0.7 : 1 },
          ]}
        >
          <Icon name={p.icon} size={20} color={c.text} />
          <Text style={[styles.label, { color: c.text }]}>{p.label}</Text>
        </Pressable>
      ))}
      {message ? (
        <Body accessibilityRole="alert" style={{ fontWeight: '600' }}>
          {message}
        </Body>
      ) : null}
      <View style={styles.divider}>
        <View style={[styles.rule, { backgroundColor: c.border }]} />
        <Text style={{ color: c.muted, fontFamily: font, fontSize: 14 }}>or</Text>
        <View style={[styles.rule, { backgroundColor: c.border }]} />
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  button: {
    height: 52,
    borderRadius: 2,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  label: { fontFamily: font, fontSize: 16, fontWeight: '600' },
  divider: { flexDirection: 'row', alignItems: 'center', gap: 10, marginVertical: 4 },
  rule: { flex: 1, height: StyleSheet.hairlineWidth },
});
