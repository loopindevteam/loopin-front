import { RefreshControl } from 'react-native';
import { useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import { useHistoryApi } from '@/api/useHistoryApi';
import {
  AppText,
  Card,
  EmptyState,
  ErrorState,
  LoadingState,
  NetworkNotice,
  Screen,
  ScreenHeader,
  Stack,
} from '@/components/ui';
import { CredentialCard } from '@/features/credentials/CredentialCard';
import { prefetchClienteCardHistory, useClienteCredentials } from '@/hooks/cliente';
import { useNetworkStatus } from '@/network';
import { colors } from '@/theme/tokens';

export default function CredencialesScreen() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const historyApi = useHistoryApi();
  const network = useNetworkStatus();
  const credentialsQuery = useClienteCredentials();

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
      refreshControl={
        <RefreshControl
          refreshing={credentialsQuery.isRefreshing}
          tintColor={colors.primary}
          onRefresh={() => void credentialsQuery.refetch()}
        />
      }
    >
      <Stack gap="lg">
        <ScreenHeader
          eyebrow="Identidad"
          title="Credenciales"
          description="Tus tarjetas de fidelidad activas en comercios adheridos."
        />

        {network.isOffline && credentialsQuery.hasCachedData ? (
          <NetworkNotice mode="offline-cache" />
        ) : null}

        <Card>
          <Stack gap="xs">
            <AppText variant="caption" muted>
              Puntos acumulados
            </AppText>
            <AppText variant="title">
              {credentialsQuery.totalPoints.toLocaleString('es-AR')} pts
            </AppText>
            <AppText muted>
              Las credenciales se actualizan con cache corto. Canjes y redenciones van a requerir conexión real.
            </AppText>
          </Stack>
        </Card>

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
          <EmptyState
            title="Todavía no tenés credenciales"
            message={
              credentialsQuery.message ??
              'Cuando acumules puntos o generes una credencial en un comercio, va a aparecer acá.'
            }
          />
        ) : null}

        {credentialsQuery.credentials.map((credential) => (
          <CredentialCard
            key={credential.id}
            credential={credential}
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
