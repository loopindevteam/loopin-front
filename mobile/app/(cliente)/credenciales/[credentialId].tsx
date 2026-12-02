import { Stack as RouterStack, useLocalSearchParams, useRouter } from 'expo-router';
import { Animated, FlatList, RefreshControl, StyleSheet, View } from 'react-native';
import { useRef } from 'react';
import {
  AppIcon,
  AppText,
  ClienteHeroHeader,
  ClienteHeroStats,
  ErrorState,
  Inline,
  ListRowSkeleton,
  Screen,
  SectionEmptyCard,
  Stack,
} from '@/components/ui';
import { CardHistoryMovementCard } from '@/features/history/CardHistoryMovementCard';
import { HeroBirthdayGiftButton } from '@/features/home/HeroBirthdayGiftButton';
import {
  useClienteCardHistory,
  useClienteCredentials,
  useExploreCommerces,
} from '@/hooks/cliente';
import { useNavigateBack } from '@/navigation/useNavigateBack';
import { useNetworkStatus } from '@/network';
import { colors, isNeutralBrandColor, radius, resolveBrandColor, spacing } from '@/theme/tokens';
import { getHistoryEmptyLabel } from '@/utils/historyEmptyLabel';

const CREDENCIALES_FALLBACK = '/(cliente)/(tabs)/credenciales' as const;

type ListItem =
  | { type: 'status'; id: string }
  | { type: 'skeleton'; id: string }
  | {
      type: 'movement';
      id: string;
      movement: ReturnType<typeof useClienteCardHistory>['movements'][number];
    };

export default function CredentialHistoryScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ credentialId?: string }>();
  const cardId = Number(params.credentialId);
  const isValidCardId = Number.isInteger(cardId) && cardId > 0;
  const network = useNetworkStatus();
  const historyQuery = useClienteCardHistory({ cardId: isValidCardId ? cardId : 0 });
  const credentialsQuery = useClienteCredentials();
  const explore = useExploreCommerces();
  const credential = credentialsQuery.credentials.find((item) => item.id === cardId);
  const commerce = credential
    ? explore.commerces.find(
        (item) =>
          item.negocioId === credential.negocioId && item.sucursalId === credential.sucursalId
      )
    : undefined;
  // Same fill as CredentialCard when explore has the commerce; else raw suc_color; else default hero gradient.
  const accentColor =
    commerce?.color ??
    (!isNeutralBrandColor(credential?.sucColor)
      ? resolveBrandColor(credential?.sucColor)
      : undefined);
  const scrollY = useRef(new Animated.Value(0)).current;
  const handleBack = useNavigateBack(CREDENCIALES_FALLBACK);

  const listItems: ListItem[] = [
    { type: 'status', id: 'status' },
    ...(historyQuery.isInitialLoading
      ? Array.from({ length: 5 }, (_, index) => ({
          type: 'skeleton' as const,
          id: `skeleton-${index}`,
        }))
      : historyQuery.movements.map((movement) => ({
          type: 'movement' as const,
          id: movement.id,
          movement,
        }))),
  ];

  if (!isValidCardId) {
    return (
      <Screen>
        <ErrorState
          title="Credencial inválida"
          message="No pudimos identificar la credencial para cargar su historial."
          actionLabel="Volver"
          onAction={handleBack}
        />
      </Screen>
    );
  }

  return (
    <Screen padded={false} edges={['left', 'right', 'bottom']}>
      <RouterStack.Screen options={{ title: 'Historial de credencial' }} />
      <FlatList
        contentInsetAdjustmentBehavior="never"
        contentContainerStyle={styles.content}
        stickyHeaderIndices={[0]}
        scrollEventThrottle={16}
        onScroll={Animated.event([{ nativeEvent: { contentOffset: { y: scrollY } } }], {
          useNativeDriver: false,
        })}
        data={listItems}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => {
          if (item.type === 'skeleton') {
            return <ListRowSkeleton />;
          }
          if (item.type === 'movement') {
            return <CardHistoryMovementCard movement={item.movement} />;
          }
          return (
            <Stack gap="md">
              {!historyQuery.isInitialLoading &&
              historyQuery.errorMessage &&
              !historyQuery.hasCachedData ? (
                <ErrorState
                  title="No pudimos cargar el historial"
                  message={historyQuery.errorMessage}
                  actionLabel={network.isOffline ? undefined : 'Reintentar'}
                  onAction={
                    network.isOffline
                      ? undefined
                      : async () => {
                          await historyQuery.refetch();
                        }
                  }
                />
              ) : null}
              {!historyQuery.isInitialLoading && historyQuery.isEmpty ? (
                <SectionEmptyCard
                  fullWidth
                  title={getHistoryEmptyLabel(historyQuery.message)}
                  icon="swap-vertical-outline"
                  onPress={() => router.push('/(cliente)/(tabs)/explorar')}
                />
              ) : null}
            </Stack>
          );
        }}
        ItemSeparatorComponent={() => <Stack gap="md" />}
        ListHeaderComponent={
          <ClienteHeroHeader
            scrollY={scrollY}
            showBack
            onBack={handleBack}
            eyebrow={credential?.branchName ?? 'Credencial'}
            title="Saldo"
            titleCount={historyQuery.currentBalance}
            titleCountSuffix=" pts"
            identityImage={commerce?.imageUrl ?? credential?.imageUrl}
            initials={commerce?.initials ?? credential?.initials}
            identityShape="rounded"
            fallbackIcon="card"
            accentColor={accentColor}
            onIdentityPress={() => router.push('/(cliente)/(tabs)/perfil')}
            compactContent={
              <Inline gap="xs">
                <View
                  accessibilityLabel={`${historyQuery.totalMovements} movimientos`}
                  accessibilityRole="text"
                  style={[styles.movPill, accentColor ? styles.brandedControl : null]}
                >
                  <AppIcon color="#FFCF5C" name="swap-vertical" size={16} />
                  <AppText variant="captionMedium" numberOfLines={1} style={styles.movLabel}>
                    {historyQuery.totalMovements} mov.
                  </AppText>
                </View>
                <HeroBirthdayGiftButton branded={Boolean(accentColor)} />
              </Inline>
            }
            expandedContent={
              <ClienteHeroStats
                items={[
                  {
                    icon: 'add-circle-outline',
                    label: 'Sumados',
                    value: historyQuery.creditedPoints,
                    valuePrefix: '+',
                  },
                  {
                    icon: 'remove-circle-outline',
                    label: 'Usados',
                    value: historyQuery.debitedPoints,
                    valuePrefix: '-',
                  },
                ]}
              />
            }
          />
        }
        refreshControl={
          <RefreshControl
            refreshing={historyQuery.isRefreshing}
            tintColor={accentColor ?? colors.primary}
            progressViewOffset={96}
            onRefresh={() => void historyQuery.refetch()}
          />
        }
        initialNumToRender={10}
        maxToRenderPerBatch={10}
        updateCellsBatchingPeriod={50}
        windowSize={7}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    flexGrow: 1,
    gap: spacing.md,
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing['2xl'],
  },
  movPill: {
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.14)',
    borderColor: 'rgba(255,255,255,0.22)',
    borderWidth: 1,
    borderRadius: radius.pill,
    flexDirection: 'row',
    flexShrink: 1,
    gap: spacing.xs,
    maxWidth: 148,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  brandedControl: {
    backgroundColor: 'rgba(0, 0, 0, 0.14)',
  },
  movLabel: { color: colors.surface },
});
