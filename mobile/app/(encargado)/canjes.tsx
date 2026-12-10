// Reconciliación pendiente: docs/MOBILE_RECONCILIACION.md (C-08).
import { useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import {
  AppIcon,
  AppText,
  AsyncSection,
  Badge,
  Card,
  EmptyState,
  FabButton,
  FilterChips,
  Inline,
  ListPagination,
  ListRowSkeleton,
  RepeatSkeleton,
  Screen,
  ScreenHeader,
  Stack,
  TextField,
  type AppIconName,
} from '@/components/ui';
import { useCanjes } from '@/hooks/encargado/useCanjes';
import { useClientPagination } from '@/hooks/useClientPagination';
import { useEncargadoTabBarInset } from '@/navigation/EncargadoTabBarInset';
import { colors, spacing } from '@/theme/tokens';
import { formatApiDateFriendly } from '@/utils/formatApiDateFriendly';
import { maskDni } from '@/utils/maskDni';
import { normalizeSearchText } from '@/utils/normalizeSearchText';

type TipoFilter = 'todos' | 'encargado' | 'promocion' | 'puntos';

const TYPE_LABELS: Record<TipoFilter, string> = {
  todos: 'Todos',
  encargado: 'Productos',
  promocion: 'Promociones',
  puntos: 'Puntos',
};

const TYPE_VISUAL: Record<
  'encargado' | 'promocion' | 'puntos',
  { icon: AppIconName; fg: string; bg: string; badge: 'primary' | 'warning' | 'success' }
> = {
  encargado: { icon: 'pricetag-outline', fg: colors.primary, bg: colors.primarySoft, badge: 'primary' },
  promocion: { icon: 'megaphone-outline', fg: colors.warning, bg: colors.warningSoft, badge: 'warning' },
  puntos: { icon: 'star-outline', fg: colors.success, bg: colors.successSoft, badge: 'success' },
};

function MetaLine({ icon, text }: { icon: AppIconName; text: string }) {
  return (
    <Inline align="center" gap="xs">
      <AppIcon color={colors.textMuted} name={icon} size={14} />
      <AppText muted numberOfLines={1} style={styles.metaText} variant="caption">
        {text}
      </AppText>
    </Inline>
  );
}

function heroTitle(canje: {
  tipo: 'encargado' | 'promocion' | 'puntos';
  producto_nombre?: string;
  codigo_publico: string;
}) {
  if (canje.tipo === 'puntos') {
    return canje.codigo_publico || 'Cupón de puntos';
  }
  return canje.producto_nombre || canje.codigo_publico || 'Canje';
}

export default function CanjesScreen() {
  const router = useRouter();
  const tabBarInset = useEncargadoTabBarInset();
  const { data, isLoading, isError } = useCanjes();
  const [filter, setFilter] = useState<TipoFilter>('todos');
  const [search, setSearch] = useState('');

  const filtered = useMemo(() => {
    if (!data) return [];
    const query = normalizeSearchText(search);
    return data.filter((canje) => {
      if (filter !== 'todos' && canje.tipo !== filter) return false;
      if (!query) return true;
      return (
        normalizeSearchText(canje.producto_nombre ?? '').includes(query) ||
        normalizeSearchText(canje.codigo_publico).includes(query) ||
        normalizeSearchText(canje.nro_ticket ?? '').includes(query) ||
        normalizeSearchText(canje.usu_dni).includes(query) ||
        normalizeSearchText(canje.encargado_nombre ?? '').includes(query)
      );
    });
  }, [data, filter, search]);

  const pagination = useClientPagination(filtered, { resetKey: `${filter}|${search}` });

  return (
    <View style={styles.root}>
      <Screen scroll edges={['left', 'right']} tabBarInset={tabBarInset + 56}>
        <ScreenHeader title="Canjes" />
        <Stack gap="md">
          <FilterChips
            onSelect={setFilter}
            options={(Object.keys(TYPE_LABELS) as TipoFilter[]).map((id) => ({
              id,
              label: TYPE_LABELS[id],
              icon:
                id === 'todos'
                  ? 'list-outline'
                  : id === 'encargado'
                    ? 'pricetag-outline'
                    : id === 'promocion'
                      ? 'megaphone-outline'
                      : 'star-outline',
            }))}
            selected={filter}
          />
          <TextField
            label="Buscar"
            onChangeText={setSearch}
            placeholder="Producto, código, ticket o DNI"
            value={search}
          />
          <AsyncSection
            isLoading={isLoading && !data}
            isEmpty={filtered.length === 0}
            errorMessage={isError ? 'No pudimos cargar los canjes.' : null}
            skeleton={<RepeatSkeleton count={4} renderItem={(index) => <ListRowSkeleton key={index} />} />}
            empty={<EmptyState title="Sin canjes" message="Todavía no se registraron canjes." />}
          >
            <Stack gap="sm">
              {pagination.pageItems.map((canje) => {
                const tone = TYPE_VISUAL[canje.tipo];
                return (
                  <Card key={canje.id}>
                    <Stack gap="sm">
                      <Inline align="flex-start" justify="space-between">
                        <AppText numberOfLines={2} style={[styles.hero, { color: tone.fg }]}>
                          {heroTitle(canje)}
                        </AppText>
                        <Badge tone={tone.badge}>{TYPE_LABELS[canje.tipo]}</Badge>
                      </Inline>

                      <Stack gap="xs">
                        {canje.tipo !== 'puntos' && canje.codigo_publico ? (
                          <MetaLine icon="qr-code-outline" text={`Código ${canje.codigo_publico}`} />
                        ) : null}
                        {canje.nro_ticket ? (
                          <MetaLine icon="receipt-outline" text={`Ticket ${canje.nro_ticket}`} />
                        ) : null}
                        <MetaLine icon="calendar-outline" text={formatApiDateFriendly(canje.fecha_canje)} />
                        <MetaLine icon="id-card-outline" text={`DNI ${maskDni(canje.usu_dni)}`} />
                        {canje.encargado_nombre ? (
                          <MetaLine icon="person-outline" text={canje.encargado_nombre.trim()} />
                        ) : null}
                      </Stack>
                    </Stack>
                  </Card>
                );
              })}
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
        icon="add"
        label="Canje"
        onPress={() => router.push('/(encargado)/canjes/nuevo')}
        showLabel
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  hero: {
    flex: 1,
    flexShrink: 1,
    fontSize: 20,
    fontWeight: '700',
    includeFontPadding: false,
    letterSpacing: -0.3,
    lineHeight: 26,
    marginRight: spacing.sm,
    minWidth: 0,
    paddingTop: 2,
  },
  metaText: {
    flexShrink: 1,
  },
});
