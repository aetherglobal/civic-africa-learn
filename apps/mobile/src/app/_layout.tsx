import { ClerkProvider, useAuth } from '@clerk/expo';
import { tokenCache } from '@clerk/expo/token-cache';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Stack, ThemeProvider } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import { Header } from '@/header';
import { setTokenGetter } from '@/lib/api';
import { useMe } from '@/lib/me';
import { useNavigationTheme } from '@/theme';
import { Toaster } from '@/toaster';

const publishableKey = process.env.EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY ?? '';
if (!publishableKey) throw new Error('Set EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY in apps/mobile/.env');

const queryClient = new QueryClient();

function RootNavigator() {
  const { isLoaded, isSignedIn, getToken } = useAuth();
  setTokenGetter(getToken);
  const me = useMe();
  const [sawSignedOut, setSawSignedOut] = useState(false);
  if (isLoaded && !isSignedIn && !sawSignedOut) setSawSignedOut(true);
  if (!isLoaded) return null;

  // After signing in, stay on the form until we know whether setup is finished. When the app opens already
  // signed in, go straight to the tabs instead, so a slow or missing connection never blocks learning.
  const signingIn = !!isSignedIn && sawSignedOut && me.isPending;

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Protected guard={!!isSignedIn && !signingIn}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="course/[id]" options={withHeader} />
        <Stack.Screen name="onboarding" options={{ gestureEnabled: false }} />
      </Stack.Protected>
      <Stack.Protected guard={!isSignedIn || signingIn}>
        <Stack.Screen name="(auth)" />
      </Stack.Protected>
      <Stack.Screen name="terms" options={withHeader} />
      <Stack.Screen name="privacy" options={withHeader} />
    </Stack>
  );
}

const withHeader = {
  headerShown: true,
  title: '',
  header: (props: Parameters<typeof Header>[0]) => <Header {...props} />,
};

export default function RootLayout() {
  const navigationTheme = useNavigationTheme();
  return (
    <ClerkProvider publishableKey={publishableKey} tokenCache={tokenCache}>
      <QueryClientProvider client={queryClient}>
        <ThemeProvider value={navigationTheme}>
          <GestureHandlerRootView>
            <RootNavigator />
            <StatusBar style="auto" />
            <Toaster />
          </GestureHandlerRootView>
        </ThemeProvider>
      </QueryClientProvider>
    </ClerkProvider>
  );
}
