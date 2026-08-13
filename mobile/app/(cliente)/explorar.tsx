import { useMemo, useState } from 'react';
import { FlatList, Pressable, StyleSheet, View } from 'react-native';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { mobileQueryKeys, mobileStaleTime } from '@loopin/query-core';
import type { Sucursal } from '@loopin/api-contracts';
import { useMobileAuthSession } from '@/auth/AuthSessionProvider';
import { AppText } from '@/components/ui/AppText';
import { ErrorState } from '@/components/ui/ErrorState';
import { LoadingState } from '@/components/ui/LoadingState';
import { Screen } from '@/components/ui/Screen';
import { TextField } from '@/components/ui/TextField';
import { colors, radius, spacing } from '@/theme/tokens';

function normalize(text: string) {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();
}

function ComercioRow({ sucursal, onPress }: { sucursal: Sucursal; onPress: () => void }) {
  return (
    <Pressable style={styles.row} onPress={onPress}>
      <View style={[styles.logoWrap, { backgroundColor: sucursal.suc_color ?? colors.surfaceElevated }]}>
        {sucursal.suc_url_foto ? (
          <Image source={{ uri: sucursal.suc_url_foto }} style={styles.logo} contentFit="cover" />
        ) : null}
      </View>
      <View style={styles.rowInfo}>
        <AppText variant="bodyMedium" numberOfLines={1}>
          {sucursal.suc_nom}
        </AppText>
        <AppText variant="caption" muted numberOfLines={1}>
          {[sucursal.rub_nom, sucursal.loc_nom].filter(Boolean).join(' · ') || sucursal.suc_dir}
        </AppText>
      </View>
    </Pressable>
  );
}

export default function ExplorarScreen() {
  const router = useRouter();
  const { clienteApi } = useMobileAuthSession();
  const [search, setSearch] = useState('');

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: mobileQueryKeys.commerce.list(),
    queryFn: () => clienteApi.getSucursales(),
    staleTime: mobileStaleTime.commerceList,
  });

  const sucursales = data?.sucursales ?? [];

  const filtered = useMemo(() => {
    const term = normalize(search);
    if (!term) return sucursales;
    return sucursales.filter((s) => normalize(s.suc_nom).includes(term));
  }, [sucursales, search]);

  if (isLoading) {
    return (
      <Screen>
        <LoadingState message="Buscando comercios..." />
      </Screen>
    );
  }

  if (error) {
    return (
      <Screen>
        <ErrorState
          message="No se pudieron cargar los comercios."
          actionLabel="Reintentar"
          onAction={() => { void refetch(); }}
        />
      </Screen>
    );
  }

  return (
    <Screen>
      <AppText variant="title" style={styles.title}>
        Explorar
      </AppText>
      <TextField
        label="Buscar comercio"
        placeholder="Nombre del comercio..."
        value={search}
        onChangeText={setSearch}
        autoCapitalize="none"
        autoCorrect={false}
      />
      <FlatList
        data={filtered}
        keyExtractor={(item) => String(item.suc_id)}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => (
          <ComercioRow
            sucursal={item}
            onPress={() => router.push(`/(cliente)/comercio/${item.suc_id}`)}
          />
        )}
        ListEmptyComponent={
          <AppText muted style={styles.empty}>
            No hay comercios que coincidan con la búsqueda.
          </AppText>
        }
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: {
    marginBottom: spacing.md,
  },
  list: {
    gap: spacing.sm,
    paddingTop: spacing.md,
    paddingBottom: spacing.xl,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.md,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  logoWrap: {
    width: 48,
    height: 48,
    borderRadius: radius.md,
    overflow: 'hidden',
  },
  logo: {
    width: '100%',
    height: '100%',
  },
  rowInfo: {
    flex: 1,
    gap: 2,
  },
  empty: {
    textAlign: 'center',
    marginTop: spacing.xl,
  },
});
