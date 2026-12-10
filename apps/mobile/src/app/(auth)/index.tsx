import { useSSO } from '@clerk/expo/experimental';
import { Link, router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Icon, type IconName } from '@/icons';
import { useColors } from '@/theme';

const tiles: { icon: IconName; label: string; rotate: string; top: string; left: string }[] = [
  { icon: 'ballot', label: 'Elections', rotate: '-6deg', top: '16%', left: '12%' },
  { icon: 'parliament', label: 'Parliament', rotate: '6deg', top: '10%', left: '56%' },
  { icon: 'scales', label: 'Your rights', rotate: '5deg', top: '56%', left: '15%' },
  { icon: 'certificate', label: 'Certificates', rotate: '-5deg', top: '58%', left: '54%' },
];

export default function Welcome() {
  const c = useColors();
  const { startSSOFlow } = useSSO();
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  // The session is activated by startSSOFlow; the root navigator then swaps to the tabs.
  const sso = async (strategy: 'oauth_google' | 'oauth_apple') => {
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
    <SafeAreaView style={[styles.flex, { backgroundColor: c.background }]} edges={['top']}>
      <View style={styles.art} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
        {tiles.map((t) => (
          <View
            key={t.label}
            style={[
              styles.tile,
              { backgroundColor: c.primarySoft, top: t.top, left: t.left, transform: [{ rotate: t.rotate }] },
            ]}
          >
            <Icon name={t.icon} size={28} color={c.primary} />
            <Text style={[styles.tileLabel, { color: c.primary }]}>{t.label}</Text>
          </View>
        ))}
      </View>

      <View style={styles.body}>
        <Text style={[styles.headline, { color: c.text }]}>Sign up to make the most of your learning</Text>

        <Pressable
          accessibilityRole="button"
          onPress={() => router.push('/sign-up')}
          disabled={busy}
          style={({ pressed }) => [
            styles.primary,
            { backgroundColor: c.primary, opacity: pressed ? 0.85 : 1 },
          ]}
        >
          <Icon name="mail" size={20} color={c.onPrimary} />
          <Text style={[styles.primaryText, { color: c.onPrimary }]}>Sign up with email</Text>
        </Pressable>

        <View style={styles.divider}>
          <View style={[styles.rule, { backgroundColor: c.border }]} />
          <Text style={[styles.small, { color: c.muted }]}>Other sign-up options</Text>
          <View style={[styles.rule, { backgroundColor: c.border }]} />
        </View>

        <View style={styles.socials}>
          {(
            [
              ['oauth_google', 'google', 'Continue with Google'],
              ['oauth_apple', 'apple', 'Continue with Apple'],
            ] as const
          ).map(([strategy, icon, label]) => (
            <Pressable
              key={strategy}
              accessibilityRole="button"
              accessibilityLabel={label}
              onPress={() => sso(strategy)}
              disabled={busy}
              style={({ pressed }) => [
                styles.social,
                {
                  borderColor: c.border,
                  backgroundColor: c.background,
                  opacity: busy ? 0.5 : pressed ? 0.7 : 1,
                },
              ]}
            >
              <Icon name={icon} size={22} color={c.text} />
            </Pressable>
          ))}
        </View>

        {message ? (
          <Text accessibilityRole="alert" style={[styles.small, styles.center, { color: c.text }]}>
            {message}
          </Text>
        ) : null}

        {/* ponytail: plain text, link to the web /terms and /privacy pages once the app knows the site URL */}
        <Text style={[styles.small, styles.center, { color: c.muted }]}>
          By signing up, you agree to our Terms of Use and Privacy Statement.
        </Text>
      </View>

      <SafeAreaView edges={['bottom']} style={{ backgroundColor: c.surface }}>
        <Text style={[styles.footer, { color: c.text }]}>
          Already have an account?{' '}
          <Link href="/sign-in" style={{ color: c.primary, fontWeight: '700' }}>
            Log in
          </Link>
        </Text>
      </SafeAreaView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  art: { height: '36%' },
  tile: {
    position: 'absolute',
    width: '30%',
    aspectRatio: 1.2,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  tileLabel: { fontSize: 13, fontWeight: '700' },
  body: { flex: 1, paddingHorizontal: 24, gap: 14 },
  headline: { fontSize: 26, fontWeight: '800', textAlign: 'center', letterSpacing: -0.3, lineHeight: 32 },
  primary: {
    marginTop: 8,
    height: 54,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  primaryText: { fontSize: 17, fontWeight: '700' },
  divider: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 6 },
  rule: { flex: 1, height: StyleSheet.hairlineWidth },
  small: { fontSize: 13, lineHeight: 18 },
  center: { textAlign: 'center' },
  socials: { flexDirection: 'row', justifyContent: 'center', gap: 14 },
  social: {
    width: 56,
    height: 56,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  footer: { fontSize: 15, textAlign: 'center', paddingVertical: 18 },
});
