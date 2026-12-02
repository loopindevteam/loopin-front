import { RefreshControl, View } from 'react-native';
import {
  AsyncSection,
  EmptyState,
  RepeatSkeleton,
  ResponsiveRail,
  Screen,
  ScreenHeader,
  VisualCardSkeleton,
} from '@/components/ui';
import { PromotionCard } from '@/features/commerce/PromotionCard';
import { usePromotionsCatalog } from '@/hooks/cliente';
import { colors, spacing } from '@/theme/tokens';

export default function PromocionesScreen() {
  const { promotions, isInitialLoading, isRefreshing, errorMessage, refetch } =
    usePromotionsCatalog();

  return (
    <Screen
      scroll
      edges={['left', 'right', 'bottom']}
      refreshControl={
        <RefreshControl refreshing={isRefreshing} tintColor={colors.primary} onRefresh={() => void refetch()} />
      }
    >
      <ScreenHeader showBack title="Promociones" description="Todos los códigos activos, de todos los comercios." />
      <AsyncSection
        isLoading={isInitialLoading}
        isEmpty={promotions.length === 0}
        errorMessage={errorMessage}
        errorActionLabel="Reintentar"
        onErrorAction={async () => {
          await refetch();
        }}
        skeleton={
          <View style={{ marginTop: spacing.lg }}>
            <ResponsiveRail>
              <RepeatSkeleton count={6} renderItem={(index) => <VisualCardSkeleton key={index} layout="offer" />} />
            </ResponsiveRail>
          </View>
        }
        empty={
          <View style={{ marginTop: spacing.lg }}>
            <EmptyState title="Sin promociones" message="No hay ofertas activas por ahora." />
          </View>
        }
      >
        <View style={{ marginTop: spacing.lg }}>
          <ResponsiveRail>
            {promotions.map((promotion) => (
              <PromotionCard key={promotion.id} promotion={promotion} />
            ))}
          </ResponsiveRail>
        </View>
      </AsyncSection>
    </Screen>
  );
}
