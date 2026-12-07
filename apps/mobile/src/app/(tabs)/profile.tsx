import { useAuth, useUser } from '@clerk/expo';
import { useQueryClient } from '@tanstack/react-query';

import { Body, Button, Screen, Title } from '@/components';

export default function Profile() {
  const { user } = useUser();
  const { signOut } = useAuth();
  const queryClient = useQueryClient();

  return (
    <Screen>
      <Title>{user?.fullName ?? 'Your profile'}</Title>
      <Body muted>{user?.primaryEmailAddress?.emailAddress}</Body>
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
