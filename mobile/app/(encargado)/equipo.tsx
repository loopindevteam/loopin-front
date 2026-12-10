// Reconciliación pendiente: docs/MOBILE_RECONCILIACION.md (C-07, C-08).
import { useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useOverlay } from '@/context/OverlayContext';
import {
  AppIcon,
  AppText,
  AsyncSection,
  Badge,
  Button,
  Card,
  EmptyState,
  EntityAvatar,
  FabButton,
  FilterChips,
  Inline,
  ListPagination,
  ListRowSkeleton,
  PlanLimitNotice,
  RepeatSkeleton,
  Screen,
  ScreenHeader,
  Stack,
  TextField,
  type AppIconName,
} from '@/components/ui';
import { usePlanLimitGate } from '@/hooks/encargado/usePlanLimitGate';
import { useStaffList, useUpdateStaffStatus } from '@/hooks/encargado/useStaffList';
import { useClientPagination } from '@/hooks/useClientPagination';
import { useEncargadoTabBarInset } from '@/navigation/EncargadoTabBarInset';
import { colors } from '@/theme/tokens';
import { normalizeSearchText } from '@/utils/normalizeSearchText';

const TIPO_LABELS: Record<2 | 4, string> = {
  2: 'Encargado',
  4: 'Operativo',
};

type EstadoFilter = 'todos' | 'activos' | 'inactivos';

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

export default function EquipoScreen() {
  const router = useRouter();
  const overlay = useOverlay();
  const tabBarInset = useEncargadoTabBarInset();
  const { data, isLoading, isError } = useStaffList();
  const updateStatus = useUpdateStaffStatus();
  const gate = usePlanLimitGate('usuarios_staff_max');
  const [estado, setEstado] = useState<EstadoFilter>('todos');
  const [search, setSearch] = useState('');

  const staff = data?.data ?? [];

  const filtered = useMemo(() => {
    const query = normalizeSearchText(search);
    return staff.filter((member) => {
      const isActive = member.usu_activo === true || member.usu_activo === 1;
      if (estado === 'activos' && !isActive) return false;
      if (estado === 'inactivos' && isActive) return false;
      if (!query) return true;
      return (
        normalizeSearchText(`${member.es_nom} ${member.es_ape}`).includes(query) ||
        normalizeSearchText(member.usu_username).includes(query)
      );
    });
  }, [staff, estado, search]);

  const pagination = useClientPagination(filtered, { resetKey: `${estado}|${search}` });

  function handleToggleStatus(usuId: string, nombre: string, isActive: boolean) {
    if (!isActive) {
      updateStatus.mutate({ usuId, data: { usu_activo: true } });
      return;
    }
    overlay.confirm({
      title: 'Dar de baja',
      message: `¿Confirmás que querés dar de baja a ${nombre}?`,
      confirmLabel: 'Dar de baja',
      variant: 'danger',
      onConfirm: async () => {
        await updateStatus.mutateAsync({ usuId, data: { usu_activo: false } });
      },
    });
  }

  return (
    <View style={styles.root}>
      <Screen scroll edges={['left', 'right']} tabBarInset={tabBarInset + 56}>
        <ScreenHeader showBack title="Equipo" onBack={() => router.back()} />
        <Stack gap="md">
          <PlanLimitNotice gate={gate} />
          <FilterChips
            onSelect={setEstado}
            options={[
              { id: 'todos', label: 'Todos', icon: 'people-outline' },
              { id: 'activos', label: 'Activos', icon: 'checkmark-circle-outline' },
              { id: 'inactivos', label: 'Inactivos', icon: 'pause-circle-outline' },
            ]}
            selected={estado}
          />
          <TextField
            label="Buscar"
            leftAccessory={<AppIcon color={colors.textMuted} name="search-outline" size={20} />}
            onChangeText={setSearch}
            placeholder="Nombre o usuario"
            value={search}
          />
          <AsyncSection
            isLoading={isLoading && !data}
            isEmpty={filtered.length === 0}
            errorMessage={isError ? 'No pudimos cargar el equipo.' : null}
            skeleton={<RepeatSkeleton count={4} renderItem={(index) => <ListRowSkeleton key={index} />} />}
            empty={<EmptyState title="Sin equipo" message="Todavía no agregaste usuarios al equipo." />}
          >
            <Stack gap="sm">
              {pagination.pageItems.map((member) => {
                const isActive = member.usu_activo === true || member.usu_activo === 1;
                const name = `${member.es_nom} ${member.es_ape}`.trim() || '?';
                const roleLabel = TIPO_LABELS[member.tip_id];
                return (
                  <Card key={member.usu_id}>
                    <Stack gap="sm">
                      <Inline align="center" justify="space-between">
                        <Inline align="center" gap="md" style={styles.identity}>
                          <EntityAvatar
                            apellido={member.es_ape}
                            name={name}
                            nombre={member.es_nom}
                            shape="circle"
                            size={40}
                            username={member.usu_username}
                          />
                          <AppText numberOfLines={1} style={styles.name} variant="bodyMedium">
                            {name}
                          </AppText>
                        </Inline>
                        <Badge tone={isActive ? 'success' : 'neutral'}>
                          {isActive ? 'Activo' : 'Inactivo'}
                        </Badge>
                      </Inline>

                      <Stack gap="xs">
                        <MetaLine
                          icon={member.tip_id === 2 ? 'shield-outline' : 'person-outline'}
                          text={roleLabel}
                        />
                        <MetaLine icon="at-outline" text={`@${member.usu_username}`} />
                      </Stack>

                      <Inline justify="flex-end">
                        <Button
                          icon={isActive ? 'person-remove-outline' : 'person-add-outline'}
                          loading={updateStatus.isPending}
                          onPress={() => handleToggleStatus(member.usu_id, name, isActive)}
                          size="xs"
                          variant={isActive ? 'dangerGhost' : 'secondary'}
                        >
                          {isActive ? 'Dar de baja' : 'Reactivar'}
                        </Button>
                      </Inline>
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
        disabled={!gate.canProceed}
        icon="add"
        label="Miembro"
        onPress={() => router.push('/(encargado)/equipo/nuevo')}
        showLabel
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  identity: {
    flex: 1,
    minWidth: 0,
    marginRight: 8,
  },
  name: {
    flex: 1,
    minWidth: 0,
  },
  metaText: {
    flexShrink: 1,
  },
});
