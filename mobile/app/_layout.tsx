import { PersistQueryClientProvider } from '@tanstack/react-query-persist-client';
import { Stack } from 'expo-router';
import { useEffect } from 'react';
import { AuthSessionProvider } from '@/auth/AuthSessionProvider';
import { bindOnlineManager, queryClient } from '@/query/client';
import { mobilePersistOptions } from '@/query/persistence';

export default function RootLayout() {
  useEffect(() => bindOnlineManager(), []);

  return (
    <PersistQueryClientProvider
      client={queryClient}
      persistOptions={mobilePersistOptions}
      onSuccess={() => queryClient.resumePausedMutations()}
    >
      <AuthSessionProvider>
        <Stack screenOptions={{ headerShown: false }} />
      </AuthSessionProvider>
    </PersistQueryClientProvider>
  );
}
