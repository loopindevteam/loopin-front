import { Pressable, StyleSheet, View } from 'react-native';
import { AppIcon, AppText, InfoSheet, Stack } from '@/components/ui';
import type { CuponEstadoOption } from '@/features/coupons/cuponEstado';
import { colors, radius, spacing } from '@/theme/tokens';

type CuponEstadoSheetProps = {
  visible: boolean;
  codigoPublico: string;
  estadoActualLabel: string;
  validTargets: CuponEstadoOption[];
  selectedEstado: number | null;
  loading?: boolean;
  onClose: () => void;
  onSelectEstado: (estadoId: number) => void;
  onConfirm: () => void;
};

export function CuponEstadoSheet({
  visible,
  codigoPublico,
  estadoActualLabel,
  validTargets,
  selectedEstado,
  loading = false,
  onClose,
  onSelectEstado,
  onConfirm,
}: CuponEstadoSheetProps) {
  return (
    <InfoSheet
      icon="settings-outline"
      onClose={onClose}
      primaryAction={
        validTargets.length > 0
          ? {
              label: loading ? 'Actualizando…' : 'Actualizar estado',
              onPress: () => {
                if (loading || selectedEstado == null) return;
                onConfirm();
              },
            }
          : undefined
      }
      secondaryAction={{ label: 'Cancelar', onPress: onClose }}
      title="Cambiar estado"
      visible={visible}
    >
      <Stack gap="md">
        <Stack gap="xs">
          <AppText muted variant="caption">
            Cupón
          </AppText>
          <AppText variant="bodyMedium">{codigoPublico}</AppText>
        </Stack>
        <Stack gap="xs">
          <AppText muted variant="caption">
            Estado actual
          </AppText>
          <AppText variant="bodyMedium">{estadoActualLabel}</AppText>
        </Stack>
        {validTargets.length === 0 ? (
          <AppText muted variant="caption">
            Este cupón no admite más cambios de estado.
          </AppText>
        ) : (
          <Stack gap="sm">
            <AppText muted variant="caption">
              Nuevo estado
            </AppText>
            {validTargets.map((option) => {
              const selected = selectedEstado === option.id;
              return (
                <Pressable
                  key={option.id}
                  accessibilityLabel={`${option.label}. ${option.description}`}
                  accessibilityRole="button"
                  accessibilityState={{ selected }}
                  onPress={() => onSelectEstado(option.id)}
                  style={[styles.option, selected ? styles.optionSelected : null]}
                >
                  <View style={styles.optionRow}>
                    <View style={styles.optionIcon}>
                      <AppIcon
                        color={selected ? colors.primary : colors.textMuted}
                        name={option.icon}
                        size={22}
                      />
                    </View>
                    <View style={styles.optionCopy}>
                      <AppText variant="bodyMedium">{option.label}</AppText>
                      <AppText muted variant="caption">
                        {option.description}
                      </AppText>
                    </View>
                    <View style={styles.optionIcon}>
                      <AppIcon
                        color={selected ? colors.primary : colors.textMuted}
                        name={selected ? 'checkmark-circle' : 'ellipse-outline'}
                        size={22}
                      />
                    </View>
                  </View>
                </Pressable>
              );
            })}
          </Stack>
        )}
      </Stack>
    </InfoSheet>
  );
}

const styles = StyleSheet.create({
  option: {
    width: '100%',
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
    padding: spacing.md,
  },
  optionSelected: {
    borderColor: colors.primary,
    backgroundColor: colors.primarySoft,
  },
  optionRow: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  optionIcon: {
    flexShrink: 0,
  },
  optionCopy: {
    flex: 1,
    minWidth: 0,
    gap: spacing.xs,
  },
});
