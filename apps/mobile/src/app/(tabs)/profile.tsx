import { useAuth, useUser } from '@clerk/expo';
import { useQueryClient } from '@tanstack/react-query';
import { router } from 'expo-router';

import { Body, Button, Screen, Title } from '@/components';
import { useMe } from '@/lib/me';

export default function Profile() {
  const { user } = useUser();
  const { data: me } = useMe();
  const { signOut } = useAuth();
  const queryClient = useQueryClient();

  return (
    <Screen>
      <Title>{me?.full_name ?? user?.fullName ?? 'Your profile'}</Title>
      <Body muted>{user?.primaryEmailAddress?.emailAddress}</Body>
      <Button title="Edit profile" variant="ghost" onPress={() => router.push('/onboarding')} />
      <Button
        title="Sign out"
        variant="ghost"
        onPress={async () => {
          await signOut();
          queryClient.clear();
        }}
      />
    </Screen>
  );
}
