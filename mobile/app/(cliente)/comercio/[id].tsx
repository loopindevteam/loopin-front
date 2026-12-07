import { apiErrorMessage } from '@loopin/api-client';
import { useMemo } from 'react';
import { FlatList, StyleSheet, View } from 'react-native';
import { Image } from 'expo-image';
import { useLocalSearchParams } from 'expo-router';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { mobileQueryKeys, mobileStaleTime } from '@loopin/query-core';
import type { Producto } from '@loopin/api-contracts';
import { useMobileAuthSession } from '@/auth/AuthSessionProvider';
import { AppText } from '@/components/ui/AppText';
import { Button } from '@/components/ui/Button';
import { ErrorState } from '@/components/ui/ErrorState';
import { LoadingState } from '@/components/ui/LoadingState';
import { Screen } from '@/components/ui/Screen';
import { colors, radius, spacing } from '@/theme/tokens';

function ProductoRow({ producto }: { producto: Producto }) {
  return (
    <View style={styles.productoRow}>
      <View style={styles.productoImgWrap}>
        {producto.pro_url_foto ? (
          <Image source={{ uri: producto.pro_url_foto }} style={styles.productoImg} contentFit="cover" />
        ) : null}
      </View>
      <View style={styles.productoInfo}>
        <AppText variant="bodyMedium" numberOfLines={2}>
          {producto.pro_nom}
        </AppText>
        <AppText variant="caption" muted>
          {producto.pro_puntos_canje} pts
        </AppText>
      </View>
    </View>
  );
}

export default function ComercioDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const sucId = Number(id);
  const { clienteApi } = useMobileAuthSession();
  const queryClient = useQueryClient();

  const sucursalQuery = useQuery({
    queryKey: mobileQueryKeys.commerce.detail(sucId),
    queryFn: () => clienteApi.getSucursalById(sucId),
    staleTime: mobileStaleTime.commerceDetail,
    enabled: Number.isFinite(sucId),
  });

  const productosQuery = useQuery({
    queryKey: mobileQueryKeys.commerce.products(sucId),
    queryFn: () => clienteApi.getProductos(null, 50),
    staleTime: mobileStaleTime.publicProducts,
    enabled: Number.isFinite(sucId),
  });

  const tarjetasQuery = useQuery({
    queryKey: mobileQueryKeys.cliente.credentials(),
    queryFn: () => clienteApi.getTarjetas(),
    staleTime: mobileStaleTime.credentials,
  });

  const productosDelComercio = useMemo(
    () => (productosQuery.data?.productos ?? []).filter((p) => p.suc_id === sucId),
    [productosQuery.data, sucId]
  );

  const yaTieneTarjeta = useMemo(
    () => (tarjetasQuery.data?.tarjetas ?? []).some((t) => t.suc_id === sucId),
    [tarjetasQuery.data, sucId]
  );

  const crearTarjetaMutation = useMutation({
    mutationFn: () => {
      const sucursal = sucursalQuery.data;
      if (!sucursal) throw new Error('Comercio no disponible');
      return clienteApi.crearTarjeta({ suc_id: sucursal.suc_id, neg_id: sucursal.neg_id });
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: mobileQueryKeys.cliente.credentials() });
    },
  });

  if (sucursalQuery.isLoading) {
    return (
      <Screen>
        <LoadingState message="Cargando comercio..." />
      </Screen>
    );
  }

  if (sucursalQuery.error || !sucursalQuery.data) {
    return (
      <Screen>
        <ErrorState
          message="No se pudo cargar el comercio."
          actionLabel="Reintentar"
          onAction={() => { void sucursalQuery.refetch(); }}
        />
      </Screen>
    );
  }

  const sucursal = sucursalQuery.data;

  return (
    <Screen>
      <FlatList
        data={productosDelComercio}
        keyExtractor={(item) => String(item.pro_id)}
        contentContainerStyle={styles.list}
        ListHeaderComponent={
          <View style={styles.header}>
            <View style={[styles.logoWrap, { backgroundColor: sucursal.suc_color ?? colors.surfaceElevated }]}>
              {sucursal.suc_url_foto ? (
                <Image source={{ uri: sucursal.suc_url_foto }} style={styles.logo} contentFit="cover" />
              ) : null}
            </View>
            <AppText variant="title">{sucursal.suc_nom}</AppText>
            <AppText muted>
              {[sucursal.rub_nom, sucursal.loc_nom].filter(Boolean).join(' · ') || sucursal.suc_dir}
            </AppText>

            {yaTieneTarjeta ? (
              <AppText variant="caption" style={styles.miembro}>
                Ya sos miembro de este comercio.
              </AppText>
            ) : (
              <Button
                loading={crearTarjetaMutation.isPending}
                onPress={() => crearTarjetaMutation.mutate()}
              >
                Sumarme a este comercio
              </Button>
            )}

            {crearTarjetaMutation.isError ? (
              <AppText variant="caption" style={styles.error}>
                {apiErrorMessage(crearTarjetaMutation.error, 'No pudimos sumarte a este comercio. Intentá de nuevo en unos minutos.')}
              </AppText>
            ) : null}

            <AppText variant="subtitle" style={styles.productosTitle}>
              Productos
            </AppText>
          </View>
        }
        renderItem={({ item }) => <ProductoRow producto={item} />}
        ListEmptyComponent={
          !productosQuery.isLoading ? (
            <AppText muted style={styles.empty}>
              Este comercio todavía no publicó productos.
            </AppText>
          ) : null
        }
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  list: {
    paddingBottom: spacing.xl,
    gap: spacing.sm,
  },
  header: {
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  logoWrap: {
    width: 64,
    height: 64,
    borderRadius: radius.lg,
    overflow: 'hidden',
  },
  logo: {
    width: '100%',
    height: '100%',
  },
  miembro: {
    color: colors.success,
  },
  error: {
    color: colors.danger,
  },
  productosTitle: {
    marginTop: spacing.md,
  },
  productoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.sm,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  productoImgWrap: {
    width: 44,
    height: 44,
    borderRadius: radius.sm,
    overflow: 'hidden',
    backgroundColor: colors.surfaceElevated,
  },
  productoImg: {
    width: '100%',
    height: '100%',
  },
  productoInfo: {
    flex: 1,
    gap: 2,
  },
  empty: {
    textAlign: 'center',
    marginTop: spacing.lg,
  },
});
