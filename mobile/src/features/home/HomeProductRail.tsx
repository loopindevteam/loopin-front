import { ActivityIndicator, FlatList, StyleSheet, View } from 'react-native';
import type { ProductListItemViewModel } from '@/features/commerce/commerceDetailMapper';
import type { ClienteCredentialViewModel } from '@/features/credentials/credentialMapper';
import { colors, spacing } from '@/theme/tokens';
import { HomeProductCard } from './HomeCards';

type HomeProductRailProps = {
  products: ProductListItemViewModel[];
  credentials: ClienteCredentialViewModel[];
  isOffline: boolean;
  generatingProductId: string | null;
  generatedProducts: Record<string, string>;
  isGeneratePending: boolean;
  productKey: (product: ProductListItemViewModel) => string;
  canGenerate: (product: ProductListItemViewModel, credential: ClienteCredentialViewModel | null) => {
    canStart: boolean;
    disabledReason: string | null;
  };
  onPressProduct: (product: ProductListItemViewModel) => void;
  onGenerate: (product: ProductListItemViewModel) => void;
  onViewCoupons: () => void;
  hasNextPage?: boolean;
  isFetchingNextPage?: boolean;
  onEndReached?: () => void;
};

export function HomeProductRail({
  products,
  credentials,
  isOffline,
  generatingProductId,
  generatedProducts,
  isGeneratePending,
  productKey,
  canGenerate,
  onPressProduct,
  onGenerate,
  onViewCoupons,
  hasNextPage = false,
  isFetchingNextPage = false,
  onEndReached,
}: HomeProductRailProps) {
  return (
    <FlatList
      horizontal
      data={products}
      keyExtractor={productKey}
      nestedScrollEnabled
      directionalLockEnabled
      keyboardShouldPersistTaps="handled"
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.track}
      onEndReached={hasNextPage ? onEndReached : undefined}
      onEndReachedThreshold={0.4}
      ListFooterComponent={
        isFetchingNextPage ? (
          <View style={styles.footer}>
            <ActivityIndicator color={colors.primary} />
          </View>
        ) : null
      }
      renderItem={({ item: product }) => {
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
            product={product}
            credential={credential}
            isOffline={isOffline}
            onPress={() => onPressProduct(product)}
            canGenerate={genState.canStart}
            disabledReason={genState.disabledReason}
            isGenerating={isGeneratePending && generatingProductId === key}
            generatedCode={generatedProducts[key] ?? null}
            onViewCoupons={onViewCoupons}
            onGenerate={() => onGenerate(product)}
          />
        );
      }}
    />
  );
}

const styles = StyleSheet.create({
  track: { gap: spacing.md, paddingRight: spacing.lg },
  footer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.md,
    width: 48,
  },
});
