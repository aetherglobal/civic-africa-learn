import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { Body, Screen, Title } from '@/components';

// Shared layout for log in and sign up: heading, then the form, then anything below it (social buttons).
export function AuthScreen({
  title,
  subtitle,
  children,
  footer,
}: {
  title: string;
  subtitle: string;
  children: ReactNode;
  footer?: ReactNode;
}) {
  return (
    <Screen underHeader>
      <View style={styles.sections}>
        <View style={styles.heading}>
          <Title accessibilityRole="header" style={styles.title}>
            {title}
          </Title>
          <Body muted>{subtitle}</Body>
        </View>
        <View style={styles.form}>{children}</View>
        {footer}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  sections: { gap: 32 },
  heading: { gap: 8 },
  title: { fontSize: 24, fontWeight: '500' },
  form: { gap: 16 },
});
