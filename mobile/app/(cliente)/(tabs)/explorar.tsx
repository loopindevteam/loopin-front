// Reconciliación pendiente: docs/MOBILE_RECONCILIACION.md (C-07).
import { Animated, FlatList, RefreshControl, StyleSheet } from 'react-native';
import { useRef, useState } from 'react';
import { useScrollToTop } from '@react-navigation/native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useQueryClient } from '@tanstack/react-query';
import { useCommerceApi } from '@/api/useCommerceApi';
import {
  Button,
  ClienteHeroHeader,
  CommerceCardSkeleton,
  ErrorState,
  Screen,
  SectionEmptyCard,
  Stack,
  TextField,
  AppText,
  Inline,
} from '@/components/ui';
import { useOverlay } from '@/context/OverlayContext';
import { CommerceCard } from '@/features/commerce/CommerceCard';
import { CommerceScopeFilterChips } from '@/features/commerce/CommerceScopeFilterChips';
import { RubroFilterChips } from '@/features/commerce/RubroFilterChips';
import type { CommerceListItemViewModel } from '@/features/commerce/commerceMapper';
import { buildCommerceRouteId } from '@/features/commerce/commerceRoute';
import { prefetchCommerceDetail, useClienteProfile, useCreateClienteCredential, useExploreCommerces } from '@/hooks/cliente';
import { useClienteTabBarInset } from '@/navigation/ClienteTabBarInset';
import { useNetworkStatus } from '@/network';
import { colors, spacing } from '@/theme/tokens';

const PAGE_SIZE = 20;

type ListItem =
  | { type: 'controls'; id: string }
  | { type: 'skeleton'; id: string }
  | { type: 'commerce'; id: string; commerce: CommerceListItemViewModel }
  | { type: 'pagination'; id: string };

export default function ExplorarScreen() {
  const clienteTabBarInset = useClienteTabBarInset();
  const router = useRouter();
  const params = useLocalSearchParams<{ scope?: string }>();
  const queryClient = useQueryClient();
  const commerceApi = useCommerceApi();
  const network = useNetworkStatus();
  const overlay = useOverlay();
  const explore = useExploreCommerces(params.scope === 'adhered' ? 'adhered' : 'all');
  const profile = useClienteProfile();
  const createCredential = useCreateClienteCredential();
  const [adheringId, setAdheringId] = useState<string | null>(null);
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const scrollY = useRef(new Animated.Value(0)).current;
  const listRef = useRef<FlatList<ListItem>>(null);
  useScrollToTop(listRef);

  const totalFiltered = explore.filteredCommerces.length;
  const visibleCommerces = explore.filteredCommerces.slice(0, Math.min(visibleCount, totalFiltered));
  const hasMore = visibleCount < totalFiltered;
  const canShowLess = visibleCount > PAGE_SIZE;

  const listItems: ListItem[] = [
    { type: 'controls', id: 'controls' },
    ...(explore.isInitialLoading
      ? Array.from({ length: 4 }, (_, index) => ({
          type: 'skeleton' as const,
          id: `skeleton-${index}`,
        }))
      : [
          ...visibleCommerces.map((commerce) => ({
            type: 'commerce' as const,
            id: commerce.id,
            commerce,
          })),
          ...(hasMore || canShowLess ? [{ type: 'pagination' as const, id: 'pagination' }] : []),
        ]),
  ];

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

  function handleAdherir(commerce: CommerceListItemViewModel) {
    overlay.confirm({
      title: 'Adherirme',
      message: `¿Confirmás que querés adherirte a ${commerce.name}?`,
      confirmLabel: 'Adherirme',
      onConfirm: async () => {
        setAdheringId(commerce.id);
        try {
          await createCredential.mutateAsync({ suc_id: commerce.sucursalId, neg_id: commerce.negocioId });
        } finally {
          setAdheringId(null);
        }
      },
    });
  }

  return (
    <Screen padded={false} edges={['left', 'right', 'bottom']}>
      <FlatList
        ref={listRef}
        data={listItems}
        keyExtractor={(item) => item.id}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        contentInsetAdjustmentBehavior="never"
        contentContainerStyle={[
          styles.content,
          { paddingBottom: spacing['2xl'] + clienteTabBarInset },
        ]}
        stickyHeaderIndices={[0]}
        scrollEventThrottle={16}
        onScroll={Animated.event([{ nativeEvent: { contentOffset: { y: scrollY } } }], {
          useNativeDriver: false,
        })}
        refreshControl={
          <RefreshControl
            refreshing={explore.isRefreshing}
            tintColor={colors.primary}
            progressViewOffset={96}
            onRefresh={() => void explore.refetch()}
          />
        }
        ListHeaderComponent={
          <ClienteHeroHeader
            scrollY={scrollY}
            title="Comercios disponibles"
            initials={profile.profile?.initials}
            identityShape="circle"
            fallbackIcon="compass"
            onIdentityPress={() => router.push('/(cliente)/(tabs)/perfil')}
          />
        }
        ItemSeparatorComponent={() => <Stack style={styles.separator} />}
        renderItem={({ item }) => {
          if (item.type === 'skeleton') {
            return <CommerceCardSkeleton />;
          }
          if (item.type === 'commerce') {
            return (
              <CommerceCard
                commerce={item.commerce}
                isAdhered={explore.adheredCommerceIds.has(`${item.commerce.negocioId}:${item.commerce.sucursalId}`)}
                isAdhering={adheringId === item.commerce.id}
                onAdherir={handleAdherir}
                onPress={handleCommercePress}
              />
            );
          }
          if (item.type === 'pagination') {
            return (
              <Stack gap="sm" style={styles.pagination}>
                <AppText muted style={{ textAlign: 'center' }} variant="caption">
                  Mostrando {visibleCommerces.length} de {totalFiltered}
                </AppText>
                <Inline gap="sm" justify="center">
                  {hasMore ? (
                    <Button
                      icon="chevron-down"
                      onPress={() => setVisibleCount((current) => Math.min(current + PAGE_SIZE, totalFiltered))}
                      size="sm"
                      variant="secondary"
                    >
                      Ver más
                    </Button>
                  ) : null}
                  {canShowLess ? (
                    <Button
                      icon="chevron-up"
                      onPress={() => {
                        setVisibleCount(PAGE_SIZE);
                        listRef.current?.scrollToOffset({ offset: 0, animated: true });
                      }}
                      size="sm"
                      variant="secondary"
                    >
                      Ver menos
                    </Button>
                  ) : null}
                </Inline>
              </Stack>
            );
          }
          return (
            <Stack gap="lg" style={styles.controls}>
              <TextField
                label="Buscar comercio"
                autoCapitalize="none"
                autoCorrect={false}
                clearButtonMode="while-editing"
                placeholder="Busque un comercio aquí"
                value={explore.search}
                onChangeText={(value) => {
                  explore.setSearch(value);
                  setVisibleCount(PAGE_SIZE);
                }}
              />
              <CommerceScopeFilterChips
                selectedScope={explore.selectedScope}
                onSelect={(scope) => {
                  explore.setSelectedScope(scope);
                  setVisibleCount(PAGE_SIZE);
                }}
              />
              <RubroFilterChips
                rubros={explore.rubros}
                selectedRubroId={explore.selectedRubroId}
                onSelect={(id) => {
                  explore.setSelectedRubroId(id);
                  setVisibleCount(PAGE_SIZE);
                }}
              />
              {!explore.isInitialLoading && explore.errorMessage && !explore.hasCachedData ? (
                <ErrorState
                  title="No pudimos cargar comercios"
                  message={explore.errorMessage}
                  actionLabel={network.isOffline ? undefined : 'Reintentar'}
                  onAction={
                    network.isOffline ? undefined : async () => {
                      await explore.refetch();
                    }
                  }
                />
              ) : null}
              {!explore.isInitialLoading && explore.isEmpty ? (
                <SectionEmptyCard
                  fullWidth
                  title="Todavía no hay comercios — volvé más tarde"
                  icon="storefront-outline"
                  onPress={() => void explore.refetch()}
                />
              ) : null}
              {!explore.isInitialLoading && explore.isFilteredEmpty ? (
                <SectionEmptyCard
                  fullWidth
                  title={
                    explore.selectedScope === 'adhered'
                      ? 'Todavía no te adheriste a ningún comercio.'
                      : explore.search
                        ? `No se encontraron comercios que coincidan con "${explore.search}"`
                        : 'No se encontraron comercios para el filtro seleccionado'
                  }
                  icon="search-outline"
                  onPress={() => {
                    explore.setSearch('');
                    explore.setSelectedScope('all');
                    explore.setSelectedRubroId(null);
                  }}
                />
              ) : null}
            </Stack>
          );
        }}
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
    paddingTop: 0,
    paddingBottom: spacing['2xl'],
  },
  separator: {
    height: spacing.md,
  },
  controls: {
    paddingTop: spacing.lg,
  },
  pagination: {
    paddingTop: spacing.sm,
  },
});
