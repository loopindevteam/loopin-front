import { QueryClientProvider } from '@tanstack/react-query';
import { Stack } from 'expo-router';
import { useEffect } from 'react';
import { AuthSessionProvider } from '@/auth/AuthSessionProvider';
import { bindOnlineManager, queryClient } from '@/query/client';

export default function RootLayout() {
  useEffect(() => bindOnlineManager(), []);

  return (
    <QueryClientProvider client={queryClient}>
      <AuthSessionProvider>
        <Stack screenOptions={{ headerShown: false }} />
      </AuthSessionProvider>
    </QueryClientProvider>
  );
}
