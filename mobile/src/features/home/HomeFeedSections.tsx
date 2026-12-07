import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import {
  AppIcon,
  AppText,
  ErrorState,
  RepeatSkeleton,
  VisualCardSkeleton,
} from '@/components/ui';
import { PromotionCard } from '@/features/commerce/PromotionCard';
import type { ClienteCredentialViewModel } from '@/features/credentials/credentialMapper';
import { HomeProductCard, PRODUCT_CARD_WIDTH } from '@/features/home/HomeCards';
import { HomeSection } from '@/features/home/HomeSection';
import type {
  HomeFeedProductViewModel,
  HomeFeedSectionViewModel,
} from '@/features/home/homeFeedMapper';
import { colors, radius, spacing } from '@/theme/tokens';

type HomeFeedSectionsProps = {
  sections: HomeFeedSectionViewModel[];
  credentials: ClienteCredentialViewModel[];
  isOffline: boolean;
  isInitialLoading: boolean;
  hasFatalError: boolean;
  errorMessage: string | null;
  generatingProductId: string | null;
  generatedProducts: Record<string, string>;
  isGeneratePending: boolean;
  productKey: (product: { id: string; negocioId: number; sucursalId: number }) => string;
  canGenerate: (
    product: HomeFeedProductViewModel,
    credential: ClienteCredentialViewModel | null
  ) => { canStart: boolean; disabledReason: string | null };
  onRetry: () => void;
  onExplore: () => void;
  onOpenCommerce: (negocioId: number, sucursalId: number) => void;
  onGenerate: (product: HomeFeedProductViewModel) => void;
  onViewCoupons: () => void;
};

function DiscoveryProductCard({
  product,
  onJoin,
}: {
  product: HomeFeedProductViewModel;
  onJoin: () => void;
}) {
  return (
    <Pressable
      accessibilityLabel={`Sumarme a ${product.branchName ?? product.name}`}
      accessibilityRole="button"
      onPress={onJoin}
      style={styles.discoveryCard}
    >
      {product.imageUrl ? (
        <Image contentFit="cover" source={{ uri: product.imageUrl }} style={StyleSheet.absoluteFill} />
      ) : (
        <View style={[StyleSheet.absoluteFill, styles.discoveryFallback]}>
          <AppIcon color={colors.textMuted} name="storefront-outline" size={28} />
        </View>
      )}
      {product.branchName ? (
        <View style={styles.discoveryBadge}>
          <AppText numberOfLines={1} style={styles.discoveryBadgeText} variant="caption">
            {product.branchName}
          </AppText>
        </View>
      ) : null}
      <LinearGradient colors={['transparent', 'rgba(0,0,0,0.85)']} style={styles.discoveryScrim}>
        <AppText numberOfLines={2} style={styles.discoveryTitle}>
          {product.name}
        </AppText>
        <AppText style={styles.discoveryMeta} variant="caption">
          {product.points.toLocaleString('es-AR')} pts · Adherite para canjear
        </AppText>
        <View style={styles.discoveryCta}>
          <AppText style={styles.discoveryCtaText} variant="captionMedium">
            Sumarme
          </AppText>
        </View>
      </LinearGradient>
    </Pressable>
  );
}

/** Puerto mobile de web `HomeFeedSections` — títulos desde backend `titulo`. */
export function HomeFeedSections({
  sections,
  credentials,
  isOffline,
  isInitialLoading,
  hasFatalError,
  errorMessage,
  generatingProductId,
  generatedProducts,
  isGeneratePending,
  productKey,
  canGenerate,
  onRetry,
  onExplore,
  onOpenCommerce,
  onGenerate,
  onViewCoupons,
}: HomeFeedSectionsProps) {
  if (hasFatalError) {
    return (
      <ErrorState
        title="No pudimos cargar tu inicio"
        message={errorMessage ?? 'Reintentá en unos minutos.'}
        actionLabel="Reintentar"
        onAction={onRetry}
      />
    );
  }

  if (isInitialLoading) {
    return (
      <>
        {[0, 1].map((row) => (
          <HomeSection key={row} title="Cargando…" horizontalScroll={false}>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.track}
            >
              <RepeatSkeleton count={3} renderItem={() => <VisualCardSkeleton />} />
            </ScrollView>
          </HomeSection>
        ))}
      </>
    );
  }

  if (sections.length === 0) {
    return (
      <ErrorState
        title="Todavía no hay recomendaciones"
        message="Adherite a comercios para ver productos y ofertas pensados para vos."
        actionLabel="Explorar comercios"
        onAction={onExplore}
      />
    );
  }

  return (
    <>
      {sections.map((section) => {
        if (section.tipo === 'promociones') {
          return (
            <HomeSection key={section.id} title={section.title}>
              {section.promotions.map((promotion) => (
                <PromotionCard key={promotion.id} promotion={promotion} />
              ))}
            </HomeSection>
          );
        }

        const isDiscovery = section.scope === 'no_adheridos';

        return (
          <HomeSection key={section.id} title={section.title} horizontalScroll={false}>
            <ScrollView
              horizontal
              nestedScrollEnabled
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.track}
            >
              {section.products.map((product) => {
                if (isDiscovery) {
                  return (
                    <DiscoveryProductCard
                      key={`${section.id}:${product.negocioId}:${product.sucursalId}:${product.id}`}
                      product={product}
                      onJoin={() => onOpenCommerce(product.negocioId, product.sucursalId)}
                    />
                  );
                }

                const key = productKey(product);
                const credential =
                  credentials.find(
                    (item) =>
                      item.negocioId === product.negocioId &&
                      item.sucursalId === product.sucursalId &&
                      item.isActive
                  ) ?? null;
                const genState = canGenerate(product, credential);

                return (
                  <HomeProductCard
                    key={`${section.id}:${key}`}
                    product={product}
                    credential={credential}
                    isOffline={isOffline}
                    canGenerate={genState.canStart}
                    disabledReason={genState.disabledReason}
                    isGenerating={isGeneratePending && generatingProductId === key}
                    generatedCode={generatedProducts[key] ?? null}
                    onPress={() => onOpenCommerce(product.negocioId, product.sucursalId)}
                    onGenerate={() => onGenerate(product)}
                    onViewCoupons={onViewCoupons}
                  />
                );
              })}
            </ScrollView>
          </HomeSection>
        );
      })}
    </>
  );
}

const styles = StyleSheet.create({
  track: {
    gap: spacing.md,
    paddingRight: spacing.lg,
  },
  discoveryCard: {
    borderRadius: radius.xl,
    height: Math.round((PRODUCT_CARD_WIDTH * 4) / 3),
    overflow: 'hidden',
    width: PRODUCT_CARD_WIDTH,
  },
  discoveryFallback: {
    alignItems: 'center',
    backgroundColor: colors.surfaceElevated,
    justifyContent: 'center',
  },
  discoveryBadge: {
    backgroundColor: 'rgba(0,0,0,0.45)',
    borderRadius: radius.pill,
    left: spacing.sm,
    maxWidth: PRODUCT_CARD_WIDTH - spacing.md,
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
    position: 'absolute',
    top: spacing.sm,
  },
  discoveryBadgeText: {
    color: colors.surface,
    fontWeight: '600',
  },
  discoveryScrim: {
    bottom: 0,
    gap: 4,
    justifyContent: 'flex-end',
    left: 0,
    padding: spacing.sm,
    position: 'absolute',
    right: 0,
    top: '35%',
  },
  discoveryTitle: {
    color: colors.surface,
    fontSize: 14,
    fontWeight: '700',
    lineHeight: 18,
  },
  discoveryMeta: {
    color: 'rgba(255,255,255,0.8)',
  },
  discoveryCta: {
    alignItems: 'center',
    backgroundColor: colors.primary,
    borderRadius: radius.pill,
    marginTop: 4,
    paddingVertical: 8,
  },
  discoveryCtaText: {
    color: colors.surface,
  },
});
