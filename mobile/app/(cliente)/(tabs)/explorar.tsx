import { Animated, FlatList, RefreshControl, StyleSheet } from 'react-native';
import { useRef } from 'react';
import { useScrollToTop } from '@react-navigation/native';
import { useRouter } from 'expo-router';
import { useQueryClient } from '@tanstack/react-query';
import { useCommerceApi } from '@/api/useCommerceApi';
import {
  ClienteHeroHeader,
  CommerceCardSkeleton,
  ErrorState,
  Screen,
  SectionEmptyCard,
  Stack,
  TextField,
  AppText,
} from '@/components/ui';
import { CommerceCard } from '@/features/commerce/CommerceCard';
import { CommerceScopeFilterChips } from '@/features/commerce/CommerceScopeFilterChips';
import { RubroFilterChips } from '@/features/commerce/RubroFilterChips';
import type { CommerceListItemViewModel } from '@/features/commerce/commerceMapper';
import { buildCommerceRouteId } from '@/features/commerce/commerceRoute';
import { prefetchCommerceDetail, useClienteProfile, useExploreCommerces } from '@/hooks/cliente';
import { useClienteTabBarInset } from '@/navigation/ClienteTabBarInset';
import { useNetworkStatus } from '@/network';
import { colors, spacing } from '@/theme/tokens';

type ListItem =
  | { type: 'controls'; id: string }
  | { type: 'skeleton'; id: string }
  | { type: 'commerce'; id: string; commerce: CommerceListItemViewModel };

export default function ExplorarScreen() {
  const clienteTabBarInset = useClienteTabBarInset();
  const router = useRouter();
  const queryClient = useQueryClient();
  const commerceApi = useCommerceApi();
  const network = useNetworkStatus();
  const explore = useExploreCommerces();
  const profile = useClienteProfile();
  const scrollY = useRef(new Animated.Value(0)).current;
  const listRef = useRef<FlatList<ListItem>>(null);
  useScrollToTop(listRef);

  const listItems: ListItem[] = [
    { type: 'controls', id: 'controls' },
    ...(explore.isInitialLoading
      ? Array.from({ length: 4 }, (_, index) => ({
          type: 'skeleton' as const,
          id: `skeleton-${index}`,
        }))
      : explore.filteredCommerces.map((commerce) => ({
          type: 'commerce' as const,
          id: commerce.id,
          commerce,
        }))),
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
            eyebrow="Descubrí cerca tuyo"
            title="Explorar"
            subtitle="Buscá por nombre, dirección o rubro"
            identityImage={profile.profile?.photoUrl}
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
            return <CommerceCard commerce={item.commerce} onPress={handleCommercePress} />;
          }
          return (
            <Stack gap="lg" style={styles.controls}>
              <TextField
                label="Buscar comercio"
                autoCapitalize="none"
                autoCorrect={false}
                clearButtonMode="while-editing"
                placeholder="Nombre, dirección o rubro"
                value={explore.search}
                onChangeText={explore.setSearch}
              />
              <CommerceScopeFilterChips
                selectedScope={explore.selectedScope}
                onSelect={explore.setSelectedScope}
              />
              <RubroFilterChips
                rubros={explore.rubros}
                selectedRubroId={explore.selectedRubroId}
                onSelect={explore.setSelectedRubroId}
              />
              {!explore.isInitialLoading && explore.totalCommerces > 0 ? (
                <AppText variant="caption" muted>
                  {explore.filteredCommerces.length} de {explore.totalCommerces} comercios
                </AppText>
              ) : null}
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
                      ? 'No tenés comercios adheridos con estos filtros'
                      : 'Sin resultados — probá otra búsqueda o rubro'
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
});
