import { FlatList, RefreshControl, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { useQueryClient } from '@tanstack/react-query';
import { useCommerceApi } from '@/api/useCommerceApi';
import {
  EmptyState,
  ErrorState,
  LoadingState,
  NetworkNotice,
  Screen,
  ScreenHeader,
  Stack,
  TextField,
  AppText,
} from '@/components/ui';
import { CommerceCard } from '@/features/commerce/CommerceCard';
import { RubroFilterChips } from '@/features/commerce/RubroFilterChips';
import type { CommerceListItemViewModel } from '@/features/commerce/commerceMapper';
import { buildCommerceRouteId } from '@/features/commerce/commerceRoute';
import { prefetchCommerceDetail, useExploreCommerces } from '@/hooks/cliente';
import { useNetworkStatus } from '@/network';
import { colors, spacing } from '@/theme/tokens';

export default function ExplorarScreen() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const commerceApi = useCommerceApi();
  const network = useNetworkStatus();
  const explore = useExploreCommerces();
  const handleCommercePress = (commerce: CommerceListItemViewModel) => {
    void prefetchCommerceDetail(queryClient, commerceApi, {
      negocioId: commerce.negocioId,
      sucursalId: commerce.sucursalId,
    });
    router.push({
      pathname: '/(cliente)/comercios/[commerceId]',
      params: {
        commerceId: buildCommerceRouteId({
          negocioId: commerce.negocioId,
          sucursalId: commerce.sucursalId,
        }),
      },
    });
  };

  if (explore.isInitialLoading) {
    return (
      <Screen>
        <LoadingState message="Cargando comercios..." />
      </Screen>
    );
  }

  return (
    <Screen padded={false}>
      <FlatList
        data={explore.filteredCommerces}
        keyExtractor={(item) => item.id}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.content}
        refreshControl={
          <RefreshControl
            refreshing={explore.isRefreshing}
            tintColor={colors.primary}
            onRefresh={() => void explore.refetch()}
          />
        }
        ListHeaderComponent={
          <Stack gap="lg">
            <ScreenHeader
              eyebrow="Descubrimiento"
              title="Explorar"
              description="Encontrá comercios adheridos y beneficios disponibles."
            />

            {network.isOffline && explore.hasCachedData ? (
              <NetworkNotice mode="offline-cache" />
            ) : null}

            <TextField
              label="Buscar comercio"
              autoCapitalize="none"
              autoCorrect={false}
              clearButtonMode="while-editing"
              placeholder="Nombre, dirección o rubro"
              value={explore.search}
              onChangeText={explore.setSearch}
            />

            <RubroFilterChips
              rubros={explore.rubros}
              selectedRubroId={explore.selectedRubroId}
              onSelect={explore.setSelectedRubroId}
            />

            {explore.totalCommerces > 0 ? (
              <AppText variant="caption" muted>
                {explore.filteredCommerces.length} de {explore.totalCommerces} comercios
              </AppText>
            ) : null}

            {explore.errorMessage && !explore.hasCachedData ? (
              <ErrorState
                title="No pudimos cargar comercios"
                message={explore.errorMessage}
                actionLabel={network.isOffline ? undefined : 'Reintentar'}
                onAction={
                  network.isOffline
                    ? undefined
                    : async () => {
                        await explore.refetch();
                      }
                }
              />
            ) : null}

            {explore.isEmpty ? (
              <EmptyState
                title="Todavía no hay comercios"
                message="Cuando haya comercios publicados y disponibles, los vas a ver acá."
              />
            ) : null}

            {explore.isFilteredEmpty ? (
              <EmptyState
                title="Sin resultados"
                message="Probá cambiar la búsqueda o seleccionar otro rubro."
              />
            ) : null}
          </Stack>
        }
        ItemSeparatorComponent={() => <Stack style={styles.separator} />}
        renderItem={({ item }) => <CommerceCard commerce={item} onPress={handleCommercePress} />}
        initialNumToRender={8}
        maxToRenderPerBatch={8}
        updateCellsBatchingPeriod={50}
        windowSize={7}
        removeClippedSubviews
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    padding: spacing.lg,
    paddingBottom: spacing['2xl'],
  },
  separator: {
    height: spacing.md,
  },
});
