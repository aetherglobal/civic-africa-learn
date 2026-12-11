import { useState, type ReactNode } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  type TextInputProps,
  type TextProps,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Spinner } from '@/loading';
import { font, useColors } from '@/theme';

export function Screen({ children, underHeader }: { children: ReactNode; underHeader?: boolean }) {
  const c = useColors();
  return (
    <SafeAreaView
      style={{ flex: 1, backgroundColor: c.background }}
      edges={underHeader ? ['left', 'right'] : ['top', 'left', 'right']}
    >
      <ScrollView
        contentInsetAdjustmentBehavior="automatic"
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.content}
      >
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
  icon,
  loading,
}: {
  title: string;
  onPress: () => void;
  disabled?: boolean;
  variant?: 'primary' | 'ghost' | 'inverse' | 'subtle' | 'text';
  icon?: (color: string) => ReactNode;
  loading?: boolean;
}) {
  const c = useColors();
  const v = {
    primary: { fill: c.primary, border: c.primary, text: c.onPrimary },
    ghost: { fill: 'transparent', border: c.border, text: c.text },
    inverse: { fill: c.text, border: c.text, text: c.background },
    subtle: { fill: c.surface, border: c.surface, text: c.text },
    text: { fill: 'transparent', border: 'transparent', text: c.primary },
  }[variant];
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={title}
      accessibilityState={{ disabled: !!(disabled || loading), busy: !!loading }}
      onPress={onPress}
      disabled={disabled || loading}
      style={({ pressed }) => [
        styles.button,
        { backgroundColor: v.fill, borderColor: v.border },
        { opacity: disabled ? 0.5 : pressed ? 0.8 : 1 },
      ]}
    >
      {loading ? (
        <Spinner color={v.text} />
      ) : (
        <>
          {icon?.(v.text)}
          <Text style={[styles.buttonText, { color: v.text }]}>{title}</Text>
        </>
      )}
    </Pressable>
  );
}

export function ErrorText(props: TextProps) {
  const c = useColors();
  return <Body accessibilityRole="alert" {...props} style={[{ color: c.danger }, props.style]} />;
}

export function Input({ error, ...props }: TextInputProps & { error?: string }) {
  const c = useColors();
  const [focused, setFocused] = useState(false);
  return (
    <View style={styles.field}>
      <TextInput
        placeholderTextColor={c.muted}
        accessibilityLabel={props.placeholder}
        accessibilityHint={error}
        {...props}
        onFocus={(e) => {
          setFocused(true);
          props.onFocus?.(e);
        }}
        onBlur={(e) => {
          setFocused(false);
          props.onBlur?.(e);
        }}
        style={[
          styles.input,
          {
            color: c.text,
            borderColor: error ? c.danger : focused ? c.primary : c.surface,
            backgroundColor: focused ? c.background : c.surface,
          },
          props.style,
        ]}
      />
      {error ? <ErrorText style={styles.fieldError}>{error}</ErrorText> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  content: { padding: 20, gap: 12 },
  title: { fontFamily: font, fontSize: 26, fontWeight: '700' },
  body: { fontFamily: font, fontSize: 16, lineHeight: 22 },
  card: { padding: 16, borderRadius: 2, borderWidth: StyleSheet.hairlineWidth, gap: 4 },
  button: {
    height: 52,
    borderWidth: 1,
    borderRadius: 2,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  buttonText: { fontFamily: font, fontSize: 16, fontWeight: '600' },
  field: { gap: 6 },
  fieldError: { fontSize: 14, lineHeight: 20 },
  input: {
    minHeight: 52,
    borderWidth: 1.5,
    borderRadius: 2,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontFamily: font,
    fontSize: 16,
  },
});
