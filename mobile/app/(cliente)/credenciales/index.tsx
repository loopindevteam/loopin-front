import { useRef } from 'react';
import { Animated, RefreshControl } from 'react-native';
import { useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import { useHistoryApi } from '@/api/useHistoryApi';
import {
  ClienteHeroHeader,
  ClienteHeroStats,
  ErrorState,
  LoadingState,
  Screen,
  SectionEmptyCard,
  Stack,
} from '@/components/ui';
import { CredentialCard } from '@/features/credentials/CredentialCard';
import {
  prefetchClienteCardHistory,
  useClienteCredentials,
  useClienteProfile,
  useExploreCommerces,
} from '@/hooks/cliente';
import { useNetworkStatus } from '@/network';
import { colors } from '@/theme/tokens';

export default function CredencialesScreen() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const historyApi = useHistoryApi();
  const network = useNetworkStatus();
  const credentialsQuery = useClienteCredentials();
  const profileQuery = useClienteProfile();
  const explore = useExploreCommerces();
  const scrollY = useRef(new Animated.Value(0)).current;

  if (credentialsQuery.isInitialLoading) {
    return (
      <Screen>
        <LoadingState message="Cargando tus credenciales..." />
      </Screen>
    );
  }

  return (
    <Screen
      scroll
      stickyHeaderIndices={[0]}
      scrollEventThrottle={16}
      adjustContentInset={false}
      edges={['left', 'right', 'bottom']}
      onScroll={Animated.event([{ nativeEvent: { contentOffset: { y: scrollY } } }], {
        useNativeDriver: false,
      })}
      contentContainerStyle={{ paddingTop: 0 }}
      refreshControl={
        <RefreshControl
          refreshing={credentialsQuery.isRefreshing}
          tintColor={colors.primary}
          progressViewOffset={96}
          onRefresh={() => void credentialsQuery.refetch()}
        />
      }
    >
      <ClienteHeroHeader
        scrollY={scrollY}
        eyebrow={profileQuery.profile?.displayName ?? 'Tus beneficios'}
        title="Credenciales"
        identityImage={profileQuery.profile?.photoUrl}
        fallbackIcon="person"
        onIdentityPress={() => router.push('/(cliente)/(tabs)/perfil')}
        expandedContent={
          <ClienteHeroStats
            items={[
              {
                icon: 'card-outline',
                label: 'Activas',
                value: String(credentialsQuery.credentials.length),
              },
              {
                icon: 'storefront-outline',
                label: 'Comercios',
                value: String(
                  new Set(credentialsQuery.credentials.map((item) => item.negocioId)).size
                ),
              },
            ]}
          />
        }
      />

      <Stack gap="lg" style={{ paddingTop: 12 }}>
        {credentialsQuery.errorMessage && !credentialsQuery.hasCachedData ? (
          <ErrorState
            title="No pudimos cargar tus credenciales"
            message={credentialsQuery.errorMessage}
            actionLabel={network.isOffline ? undefined : 'Reintentar'}
            onAction={
              network.isOffline
                ? undefined
                : async () => {
                    await credentialsQuery.refetch();
                  }
            }
          />
        ) : null}

        {credentialsQuery.isEmpty ? (
          <SectionEmptyCard
            fullWidth
            title="Todavía no tenés credenciales — explorá comercios y adherite"
            icon="card-outline"
            onPress={() => router.push('/(cliente)/(tabs)/explorar')}
          />
        ) : null}

        {credentialsQuery.credentials.map((credential) => (
          <CredentialCard
            key={credential.id}
            credential={credential}
            holderName={profileQuery.profile?.displayName}
            imageUrl={
              explore.commerces.find(
                (commerce) =>
                  commerce.negocioId === credential.negocioId &&
                  commerce.sucursalId === credential.sucursalId
              )?.imageUrl
            }
            accentColor={
              explore.commerces.find(
                (commerce) =>
                  commerce.negocioId === credential.negocioId &&
                  commerce.sucursalId === credential.sucursalId
              )?.color
            }
            onPress={(selectedCredential) => {
              void prefetchClienteCardHistory(queryClient, historyApi, selectedCredential.id);
              router.push(`/(cliente)/credenciales/${selectedCredential.id}`);
            }}
          />
        ))}
      </Stack>
    </Screen>
  );
}
