import { ClerkProvider, useAuth } from '@clerk/expo';
import {
  PlayfairDisplay_700Bold_Italic,
  PlayfairDisplay_900Black,
  useFonts,
} from '@expo-google-fonts/playfair-display';
import { tokenCache } from '@clerk/expo/token-cache';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Stack, ThemeProvider } from 'expo-router';
import { StatusBar } from 'expo-status-bar';

import { setTokenGetter } from '@/lib/api';
import { useNavigationTheme } from '@/theme';

const publishableKey = process.env.EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY ?? '';
if (!publishableKey) throw new Error('Set EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY in apps/mobile/.env');

const queryClient = new QueryClient();

function RootNavigator() {
  const { isLoaded, isSignedIn, getToken } = useAuth();
  setTokenGetter(getToken);
  if (!isLoaded) return null;

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Protected guard={!!isSignedIn}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="course/[id]" options={{ headerShown: true, title: '' }} />
      </Stack.Protected>
      <Stack.Protected guard={!isSignedIn}>
        <Stack.Screen name="(auth)" />
      </Stack.Protected>
    </Stack>
  );
}

export default function RootLayout() {
  // The splash stays up until this returns non-null, so the headline never flashes in the system font.
  const [fontsLoaded] = useFonts({ PlayfairDisplay_900Black, PlayfairDisplay_700Bold_Italic });
  const navigationTheme = useNavigationTheme();
  if (!fontsLoaded) return null;

  return (
    <ClerkProvider publishableKey={publishableKey} tokenCache={tokenCache}>
      <QueryClientProvider client={queryClient}>
        <ThemeProvider value={navigationTheme}>
          <RootNavigator />
          <StatusBar style="auto" />
        </ThemeProvider>
      </QueryClientProvider>
    </ClerkProvider>
  );
}
