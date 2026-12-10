import type { ReactNode } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  type TextInputProps,
  type TextProps,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { font, useColors } from '@/theme';

export function Screen({ children, underHeader }: { children: ReactNode; underHeader?: boolean }) {
  const c = useColors();
  return (
    <SafeAreaView
      style={{ flex: 1, backgroundColor: c.background }}
      edges={underHeader ? ['left', 'right'] : ['top', 'left', 'right']}
    >
      <ScrollView contentInsetAdjustmentBehavior="automatic" contentContainerStyle={styles.content}>
        {children}
      </ScrollView>
    </SafeAreaView>
  );
}

export function Title(props: TextProps) {
  const c = useColors();
  return <Text {...props} style={[styles.title, { color: c.text }, props.style]} />;
}

export function Body({ muted, ...props }: TextProps & { muted?: boolean }) {
  const c = useColors();
  return <Text {...props} style={[styles.body, { color: muted ? c.muted : c.text }, props.style]} />;
}

export function Card({ children, onPress }: { children: ReactNode; onPress?: () => void }) {
  const c = useColors();
  return (
    <Pressable
      onPress={onPress}
      disabled={!onPress}
      style={({ pressed }) => [
        styles.card,
        { backgroundColor: c.surface, borderColor: c.border, opacity: pressed ? 0.7 : 1 },
      ]}
    >
      {children}
    </Pressable>
  );
}

export function Button({
  title,
  onPress,
  disabled,
  variant = 'primary',
}: {
  title: string;
  onPress: () => void;
  disabled?: boolean;
  variant?: 'primary' | 'ghost';
}) {
  const c = useColors();
  const primary = variant === 'primary';
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [
        styles.button,
        primary ? { backgroundColor: c.primary, borderColor: c.primary } : { borderColor: c.border },
        { opacity: disabled ? 0.5 : pressed ? 0.8 : 1 },
      ]}
    >
      <Text style={[styles.buttonText, { color: primary ? c.onPrimary : c.text }]}>{title}</Text>
    </Pressable>
  );
}

export function Input(props: TextInputProps) {
  const c = useColors();
  return (
    <TextInput
      placeholderTextColor={c.muted}
      {...props}
      style={[
        styles.input,
        { color: c.text, borderColor: c.border, backgroundColor: c.surface },
        props.style,
      ]}
    />
  );
}

export function Loading() {
  const c = useColors();
  return (
    <View style={styles.center}>
      <ActivityIndicator color={c.primary} />
    </View>
  );
}

const styles = StyleSheet.create({
  content: { padding: 20, gap: 12 },
  title: { fontFamily: font, fontSize: 26, fontWeight: '700' },
  body: { fontFamily: font, fontSize: 16, lineHeight: 22 },
  card: { padding: 16, borderRadius: 2, borderWidth: StyleSheet.hairlineWidth, gap: 4 },
  button: { height: 52, borderWidth: 1, borderRadius: 2, alignItems: 'center', justifyContent: 'center' },
  buttonText: { fontFamily: font, fontSize: 16, fontWeight: '600' },
  input: {
    borderWidth: 1,
    borderRadius: 2,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontFamily: font,
    fontSize: 16,
  },
  center: { padding: 32, alignItems: 'center' },
});
