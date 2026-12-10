import { router } from 'expo-router';
import { Image, StyleSheet, Text, useColorScheme, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button } from '@/components';
import { useColors } from '@/theme';

export default function Welcome() {
  const c = useColors();
  const dark = useColorScheme() === 'dark';

  return (
    <SafeAreaView style={[styles.flex, { backgroundColor: c.background }]}>
      <View style={styles.hero}>
        <Image
          source={dark ? require('../../../assets/logo-dark.png') : require('../../../assets/logo.png')}
          style={styles.logo}
          resizeMode="contain"
          accessibilityLabel="Africa Civic Commons"
        />
        <Text style={[styles.title, { color: c.text }]}>Welcome</Text>
        <Text style={[styles.subtitle, { color: c.muted }]}>
          Courses, quizzes and certificates on civic life across Africa.
        </Text>
      </View>

      <View style={styles.actions}>
        <Button title="Create an account" onPress={() => router.push('/sign-up')} />
        <Button title="I already have an account" variant="ghost" onPress={() => router.push('/sign-in')} />
        <Text style={[styles.note, { color: c.muted }]}>
          Google, Apple and email options on the next screen
        </Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  hero: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 32 },
  logo: { width: 240, height: 72 },
  title: { fontSize: 30, fontWeight: '800', marginTop: 32, letterSpacing: -0.3 },
  subtitle: { fontSize: 16, lineHeight: 22, textAlign: 'center', marginTop: 8 },
  actions: { paddingHorizontal: 24, paddingBottom: 12, gap: 12 },
  note: { fontSize: 13, textAlign: 'center' },
});
