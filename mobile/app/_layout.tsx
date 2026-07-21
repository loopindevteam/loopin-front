import { PersistQueryClientProvider } from '@tanstack/react-query-persist-client';
import { Stack } from 'expo-router';
import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import { AuthSessionProvider, useMobileAuthSession } from '@/auth/AuthSessionProvider';
import { BrandLoadingOverlay } from '@/components/brand';
import { OverlayProvider } from '@/context/OverlayContext';
import { stackGestureScreenOptions } from '@/navigation/stackScreenOptions';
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
        <OverlayProvider>
          <RootNavigator />
        </OverlayProvider>
      </AuthSessionProvider>
    </PersistQueryClientProvider>
  );
}

function RootNavigator() {
  const { showBrandLoader, markBrandIntroComplete } = useMobileAuthSession();

  return (
    <View style={styles.root}>
      <Stack screenOptions={stackGestureScreenOptions} />
      <BrandLoadingOverlay
        visible={showBrandLoader}
        onIntroComplete={markBrandIntroComplete}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
});
