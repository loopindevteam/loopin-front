// Reconciliación pendiente: docs/MOBILE_RECONCILIACION.md (C-08, D-04).
import { useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import {
  AppText,
  AsyncSection,
  EmptyState,
  FabButton,
  FilterChips,
  ListPagination,
  PlanLimitNotice,
  Screen,
  ScreenHeader,
  SkeletonBox,
  Stack,
  TextField,
} from '@/components/ui';
import type { ProductListItemViewModel } from '@/features/commerce/commerceDetailMapper';
import { HomeProductCard } from '@/features/home/HomeCards';
import { useProductos } from '@/hooks/encargado/useProductos';
import { usePlanLimitGate } from '@/hooks/encargado/usePlanLimitGate';
import { useClientPagination } from '@/hooks/useClientPagination';
import { useEncargadoTabBarInset } from '@/navigation/EncargadoTabBarInset';
import { colors, radius, spacing } from '@/theme/tokens';
import { normalizeImageUrl } from '@/utils/imageUrl';
import { normalizeSearchText } from '@/utils/normalizeSearchText';

type EstadoFilter = 'todos' | 'activos' | 'inactivos';

function mapEncargadoProduct(producto: {
  pro_id: number;
  pro_nom: string;
  pro_puntos_canje: number;
  pro_cantidad_disp: number;
  pro_url_foto?: string | null;
  pro_activo: number;
  neg_id: number;
  suc_id: number;
  suc_nom?: string | null;
  cat_tip_nom?: string | null;
  pro_tip_nom?: string | null;
  pro_tyc?: string | null;
}): ProductListItemViewModel & { inactive: boolean } {
  return {
    id: String(producto.pro_id),
    name: producto.pro_nom.trim(),
    points: producto.pro_puntos_canje,
    available: producto.pro_cantidad_disp,
    imageUrl: normalizeImageUrl(producto.pro_url_foto),
    category: producto.cat_tip_nom?.trim() || null,
    type: producto.pro_tip_nom?.trim() || null,
    terms: producto.pro_tyc?.trim() || null,
    negocioId: producto.neg_id,
    sucursalId: producto.suc_id,
    branchName: producto.suc_nom?.trim() || null,
    inactive: producto.pro_activo === 0,
  };
}

export default function ProductosScreen() {
  const router = useRouter();
  const tabBarInset = useEncargadoTabBarInset();
  const { width: windowWidth } = useWindowDimensions();
  const { data, isLoading, isError } = useProductos();
  const gate = usePlanLimitGate('productos_publicados_max');
  const [search, setSearch] = useState('');
  const [estado, setEstado] = useState<EstadoFilter>('todos');

  const gap = 12;
  const horizontalPad = spacing.lg * 2;
  const cardWidth = Math.floor((windowWidth - horizontalPad - gap) / 2);

  const filtered = useMemo(() => {
    const productos = data?.productos ?? [];
    const query = normalizeSearchText(search);
    return productos
      .filter((producto) => {
        const isActive = producto.pro_activo !== 0;
        if (estado === 'activos' && !isActive) return false;
        if (estado === 'inactivos' && isActive) return false;
        if (!query) return true;
        return normalizeSearchText(producto.pro_nom).includes(query);
      })
      .map(mapEncargadoProduct);
  }, [data, search, estado]);

  const pagination = useClientPagination(filtered, {
    pageSize: 12,
    resetKey: `${estado}|${search}`,
  });

  return (
    <View style={styles.root}>
      <Screen scroll edges={['left', 'right']} tabBarInset={tabBarInset + 72}>
        <ScreenHeader title="Productos" />
        <Stack gap="md">
          <PlanLimitNotice gate={gate} />
          <FilterChips
            onSelect={setEstado}
            options={[
              { id: 'todos', label: 'Todos', icon: 'grid-outline' },
              { id: 'activos', label: 'Activos', icon: 'checkmark-circle-outline' },
              { id: 'inactivos', label: 'Inactivos', icon: 'pause-circle-outline' },
            ]}
            selected={estado}
          />
          <TextField label="Buscar" onChangeText={setSearch} placeholder="Nombre del producto" value={search} />
          <AsyncSection
            isLoading={isLoading && !data}
            isEmpty={filtered.length === 0}
            errorMessage={isError ? 'No pudimos cargar los productos.' : null}
            skeleton={<SkeletonBox height={120} />}
            empty={<EmptyState title="Sin productos" message="Todavía no cargaste productos." />}
          >
            <Stack gap="md">
              <View style={[styles.grid, { gap }]}>
                {pagination.pageItems.map((product) => (
                  <View key={product.id} style={{ width: cardWidth }}>
                    <HomeProductCard
                      credential={null}
                      isOffline={false}
                      onPress={() => router.push(`/(encargado)/productos/${product.id}/editar` as never)}
                      product={product}
                      showBranchBadge={false}
                      width={cardWidth}
                    />
                    <View style={[styles.stockBadge, product.available <= 0 ? styles.stockBadgeEmpty : null]}>
                      <AppText
                        style={[
                          styles.badgeText,
                          { color: product.available <= 0 ? colors.warning : colors.primary },
                        ]}
                        variant="caption"
                      >
                        {product.available <= 0 ? 'Sin stock' : `Stock ${product.available}`}
                      </AppText>
                    </View>
                    {product.inactive ? (
                      <View style={styles.inactiveBadge}>
                        <AppText style={[styles.badgeText, { color: colors.danger }]} variant="caption">
                          Inactivo
                        </AppText>
                      </View>
                    ) : null}
                  </View>
                ))}
              </View>
              <ListPagination
                canNext={pagination.canNext}
                canPrev={pagination.canPrev}
                onNext={pagination.nextPage}
                onPrev={pagination.prevPage}
                page={pagination.page}
                totalItems={pagination.totalItems}
                totalPages={pagination.totalPages}
              />
            </Stack>
          </AsyncSection>
        </Stack>
      </Screen>
      <FabButton
        bottomInset={tabBarInset + 16}
        disabled={!gate.canProceed}
        icon="add"
        label="Producto"
        onPress={() => router.push('/(encargado)/productos/nuevo')}
        showLabel
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  stockBadge: {
    position: 'absolute',
    top: spacing.sm,
    left: spacing.sm,
    backgroundColor: colors.primarySoft,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.sm,
    paddingVertical: 3,
    zIndex: 2,
  },
  stockBadgeEmpty: {
    backgroundColor: colors.warningSoft,
  },
  inactiveBadge: {
    position: 'absolute',
    top: spacing.sm,
    right: spacing.sm,
    backgroundColor: colors.dangerSoft,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.sm,
    paddingVertical: 3,
    zIndex: 2,
  },
  badgeText: {
    fontSize: 10,
    fontWeight: '700',
  },
});
