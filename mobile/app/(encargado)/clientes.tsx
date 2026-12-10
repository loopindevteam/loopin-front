// Reconciliación pendiente: docs/MOBILE_RECONCILIACION.md (C-08).
import { useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable } from 'react-native';
import {
  AppIcon,
  AsyncSection,
  Badge,
  EmptyState,
  EncargadoListRow,
  EntityAvatar,
  FilterChips,
  ListPagination,
  ListRowSkeleton,
  RepeatSkeleton,
  Screen,
  ScreenHeader,
  Stack,
  TextField,
} from '@/components/ui';
import { useClientes } from '@/hooks/encargado/useClientes';
import { useClientPagination } from '@/hooks/useClientPagination';
import { useEncargadoTabBarInset } from '@/navigation/EncargadoTabBarInset';
import { colors } from '@/theme/tokens';
import { maskDni } from '@/utils/maskDni';
import { normalizeSearchText } from '@/utils/normalizeSearchText';

export default function ClientesScreen() {
  const router = useRouter();
  const tabBarInset = useEncargadoTabBarInset();
  const [activo, setActivo] = useState<'activos' | 'inactivos'>('activos');
  const { data, isLoading, isError, refetch } = useClientes(activo === 'activos');
  const [search, setSearch] = useState('');

  const filtered = useMemo(() => {
    const clientes = data?.clientes ?? [];
    const query = normalizeSearchText(search);
    if (!query) return clientes;
    return clientes.filter(
      (cliente) =>
        normalizeSearchText(`${cliente.cli_nom} ${cliente.cli_ape}`).includes(query) ||
        cliente.cli_dni.includes(query)
    );
  }, [data, search]);

  const pagination = useClientPagination(filtered, { resetKey: `${activo}|${search}` });

  return (
    <Screen scroll edges={['left', 'right']} tabBarInset={tabBarInset}>
      <ScreenHeader showBack title="Clientes" onBack={() => router.back()} />
      <Stack gap="md">
        <FilterChips
          onSelect={setActivo}
          options={[
            { id: 'activos', label: 'Activos', icon: 'checkmark-circle-outline' },
            { id: 'inactivos', label: 'Inactivos', icon: 'pause-circle-outline' },
          ]}
          selected={activo}
        />
        <TextField label="Buscar" onChangeText={setSearch} placeholder="Nombre o DNI" value={search} />
          <AsyncSection
            isLoading={isLoading && !data}
            isEmpty={filtered.length === 0}
            errorMessage={isError ? 'No pudimos cargar los clientes.' : null}
            errorActionLabel="Reintentar"
            onErrorAction={() => refetch()}
            skeleton={<RepeatSkeleton count={4} renderItem={(index) => <ListRowSkeleton key={index} />} />}
            empty={<EmptyState title="Sin clientes" message="Todavía no hay clientes en esta sucursal." />}
          >
          <Stack gap="sm">
            {pagination.pageItems.map((cliente) => {
              const name = [cliente.cli_nom, cliente.cli_ape].filter(Boolean).join(' ') || '?';
              const row = (
                <EncargadoListRow
                  leading={
                    <EntityAvatar
                      apellido={cliente.cli_ape}
                      name={name}
                      nombre={cliente.cli_nom}
                      shape="circle"
                      size={40}
                    />
                  }
                  title={name}
                  meta={`DNI ${maskDni(cliente.cli_dni)}`}
                  badge={
                    cliente.tar_puntos_disponibles != null ? (
                      <Badge tone="primary">{cliente.tar_puntos_disponibles.toLocaleString('es-AR')} pts</Badge>
                    ) : cliente.tar_id ? (
                      <AppIcon color={colors.textMuted} name="chevron-forward" size={18} />
                    ) : null
                  }
                />
              );

              if (!cliente.tar_id) return <Stack key={cliente.cli_id}>{row}</Stack>;

              return (
                <Pressable
                  key={cliente.cli_id}
                  accessibilityRole="button"
                  onPress={() => router.push(`/(encargado)/clientes/${cliente.tar_id}/historial` as never)}
                >
                  {row}
                </Pressable>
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
  );
}
