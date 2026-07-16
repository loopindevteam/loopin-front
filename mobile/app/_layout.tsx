import { PersistQueryClientProvider } from '@tanstack/react-query-persist-client';
import { Stack } from 'expo-router';
import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import { AuthSessionProvider, useMobileAuthSession } from '@/auth/AuthSessionProvider';
import { BrandLoadingOverlay } from '@/components/brand';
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
        <RootNavigator />
      </AuthSessionProvider>
    </PersistQueryClientProvider>
  );
}

function RootNavigator() {
  const { showBrandLoader } = useMobileAuthSession();

  return (
    <View style={styles.root}>
      <Stack
        screenOptions={{
          headerShown: false,
          animation: 'slide_from_right',
        }}
      />
      <BrandLoadingOverlay visible={showBrandLoader} />
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
});
