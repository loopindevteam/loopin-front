import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { colors, spacing } from '@/theme/tokens';
import { AppText } from './AppText';
import { Card } from './Card';
import { Inline } from './Inline';
import { RowIcon } from './RowIcon';
import { Stack } from './Stack';
import type { AppIconName } from './AppIcon';

/** Ancho típico avatar 40 + gap md — indenta acciones bajo el copy. */
const LEADING_INSET = 40 + spacing.md;

type EncargadoListRowProps = {
  icon?: AppIconName;
  iconColor?: string;
  iconBackground?: string;
  /** Sustituye el RowIcon (p. ej. EntityAvatar). */
  leading?: ReactNode;
  title: string;
  meta?: string;
  /** Monto / pts / valor a la derecha. */
  value?: string;
  valueColor?: string;
  badge?: ReactNode;
  actions?: ReactNode;
};

/**
 * Fila de lista del panel encargado: icono/avatar · título/meta · valor/badge · acciones.
 * Evita overflow con flexShrink en la columna principal.
 */
export function EncargadoListRow({
  icon,
  iconColor = colors.primary,
  iconBackground = colors.primarySoft,
  leading,
  title,
  meta,
  value,
  valueColor,
  badge,
  actions,
}: EncargadoListRowProps) {
  const hasLeading = Boolean(leading || icon);

  return (
    <Card>
      <Stack gap="sm">
        <Inline align="center" gap="md" justify="space-between">
          <Inline align="center" gap="md" style={styles.main}>
            {leading ??
              (icon ? (
                <RowIcon backgroundColor={iconBackground} color={iconColor} name={icon} size={18} />
              ) : null)}
            <Stack gap="xs" style={styles.copy}>
              <AppText numberOfLines={2} variant="bodyMedium">
                {title}
              </AppText>
              {meta ? (
                <AppText muted numberOfLines={2} variant="caption">
                  {meta}
                </AppText>
              ) : null}
            </Stack>
          </Inline>
          {value || badge ? (
            <Stack align="flex-end" gap="xs" style={styles.trailing}>
              {value ? (
                <AppText
                  numberOfLines={1}
                  style={valueColor ? { color: valueColor } : undefined}
                  variant="captionMedium"
                >
                  {value}
                </AppText>
              ) : null}
              {badge}
            </Stack>
          ) : null}
        </Inline>
        {actions ? (
          <View style={[styles.actions, hasLeading ? styles.actionsInset : null]}>{actions}</View>
        ) : null}
      </Stack>
    </Card>
  );
}

const styles = StyleSheet.create({
  main: {
    flex: 1,
    minWidth: 0,
  },
  copy: {
    flex: 1,
    minWidth: 0,
  },
  trailing: {
    flexShrink: 0,
    maxWidth: '42%',
  },
  actions: {
    gap: spacing.sm,
  },
  actionsInset: {
    marginLeft: LEADING_INSET,
  },
});
