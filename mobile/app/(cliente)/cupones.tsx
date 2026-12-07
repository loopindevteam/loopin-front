import { apiErrorMessage } from '@loopin/api-client';
import { useState } from 'react';
import { FlatList, StyleSheet, View } from 'react-native';
import { Image } from 'expo-image';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { mobileQueryKeys, mobileStaleTime } from '@loopin/query-core';
import type { CuponCumpleanos } from '@loopin/api-contracts';
import { useMobileAuthSession } from '@/auth/AuthSessionProvider';
import { AppText } from '@/components/ui/AppText';
import { Button } from '@/components/ui/Button';
import { ErrorState } from '@/components/ui/ErrorState';
import { LoadingState } from '@/components/ui/LoadingState';
import { Screen } from '@/components/ui/Screen';
import { TextField } from '@/components/ui/TextField';
import { colors, radius, spacing } from '@/theme/tokens';

function CuponCumpleanosRow({ cupon }: { cupon: CuponCumpleanos }) {
  return (
    <View style={styles.cuponRow}>
      <View style={styles.cuponImgWrap}>
        {cupon.pro_url_foto ? (
          <Image source={{ uri: cupon.pro_url_foto }} style={styles.cuponImg} contentFit="cover" />
        ) : null}
      </View>
      <View style={styles.cuponInfo}>
        <AppText variant="bodyMedium" numberOfLines={1}>
          {cupon.cod_prom_nom}
        </AppText>
        <AppText variant="caption" muted numberOfLines={1}>
          {cupon.suc_nom}
        </AppText>
        <AppText variant="caption" style={styles.codigo}>
          {cupon.cod_prom_publico}
        </AppText>
      </View>
    </View>
  );
}

export default function CuponesScreen() {
  const { clienteApi } = useMobileAuthSession();
  const queryClient = useQueryClient();
  const [codigo, setCodigo] = useState('');
  const [resultado, setResultado] = useState<string | null>(null);

  const cumpleanosQuery = useQuery({
    queryKey: mobileQueryKeys.cliente.birthdayCoupons(),
    queryFn: () => clienteApi.getBirthdayCoupons(),
    staleTime: mobileStaleTime.publicPromotions,
  });

  const canjearMutation = useMutation({
    mutationFn: () => clienteApi.canjearCodigoPuntos({ cod_pun_publico: codigo.trim() }),
    onSuccess: (data) => {
      setResultado(`¡Listo! Sumaste ${data.puntos_asignados} pts en ${data.sucursal}.`);
      setCodigo('');
      void queryClient.invalidateQueries({ queryKey: mobileQueryKeys.cliente.credentials() });
    },
  });

  const handleCanjear = () => {
    setResultado(null);
    canjearMutation.reset();
    canjearMutation.mutate();
  };

  return (
    <Screen>
      <FlatList
        data={cumpleanosQuery.data?.cupones_cumpleanos ?? []}
        keyExtractor={(item) => item.cod_prom_publico}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => <CuponCumpleanosRow cupon={item} />}
        ListHeaderComponent={
          <View style={styles.form}>
            <AppText variant="title">Cupones</AppText>

            <View style={styles.canjearBox}>
              <AppText variant="bodyMedium">Canjear cupón de puntos</AppText>
              <TextField
                label="Código"
                placeholder="Ej: A1B2C3"
                value={codigo}
                onChangeText={setCodigo}
                autoCapitalize="characters"
                autoCorrect={false}
              />
              {canjearMutation.isError ? (
                <AppText variant="caption" style={styles.error}>
                  {apiErrorMessage(canjearMutation.error, 'No pudimos canjear el código. Revisalo y volvé a intentar.')}
                </AppText>
              ) : null}
              {resultado ? (
                <AppText variant="caption" style={styles.success}>
                  {resultado}
                </AppText>
              ) : null}
              <Button
                loading={canjearMutation.isPending}
                disabled={!codigo.trim()}
                onPress={handleCanjear}
              >
                Canjear
              </Button>
            </View>

            <AppText variant="subtitle" style={styles.cumpleanosTitle}>
              Cupones de cumpleaños
            </AppText>
          </View>
        }
        ListEmptyComponent={
          cumpleanosQuery.isLoading ? (
            <LoadingState message="Cargando cupones..." />
          ) : cumpleanosQuery.error ? (
            <ErrorState
              message="No se pudieron cargar los cupones de cumpleaños."
              actionLabel="Reintentar"
              onAction={() => { void cumpleanosQuery.refetch(); }}
            />
          ) : (
            <AppText muted style={styles.empty}>
              No tenés cupones de cumpleaños por ahora.
            </AppText>
          )
        }
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  list: {
    gap: spacing.sm,
    paddingBottom: spacing.xl,
  },
  form: {
    gap: spacing.md,
    marginBottom: spacing.md,
  },
  canjearBox: {
    gap: spacing.sm,
    padding: spacing.md,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  error: {
    color: colors.danger,
  },
  success: {
    color: colors.success,
  },
  cumpleanosTitle: {
    marginTop: spacing.sm,
  },
  cuponRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.sm,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  cuponImgWrap: {
    width: 44,
    height: 44,
    borderRadius: radius.sm,
    overflow: 'hidden',
    backgroundColor: colors.surfaceElevated,
  },
  cuponImg: {
    width: '100%',
    height: '100%',
  },
  cuponInfo: {
    flex: 1,
    gap: 2,
  },
  codigo: {
    color: colors.primary,
  },
  empty: {
    textAlign: 'center',
    marginTop: spacing.lg,
  },
});
