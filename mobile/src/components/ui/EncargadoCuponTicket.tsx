import { useId, useState } from 'react';
import { LayoutChangeEvent, Platform, StyleSheet, View } from 'react-native';
import Svg, { Circle, Defs, Mask, Rect } from 'react-native-svg';
import { colors, radius, spacing } from '@/theme/tokens';
import { AppIcon, type AppIconName } from './AppIcon';
import { AppText } from './AppText';
import { Badge } from './Badge';
import { Button } from './Button';
import { Inline } from './Inline';
import { Stack } from './Stack';

type EncargadoCuponTicketProps = {
  icon: AppIconName;
  title: string;
  meta: string;
  estadoLabel: string;
  isActive: boolean;
  onEdit?: () => void;
  editLoading?: boolean;
  onAction?: () => void;
  actionLabel?: string;
  actionIcon?: AppIconName;
  actionLoading?: boolean;
};

const NOTCH_RADIUS = 10;

/**
 * Ticket encargado con mordidas reales (máscara SVG).
 * Volumen con sombra suave — sin franja de acento.
 */
export function EncargadoCuponTicket({
  icon,
  title,
  meta,
  estadoLabel,
  isActive,
  onEdit,
  editLoading,
  onAction,
  actionLabel,
  actionIcon,
  actionLoading,
}: EncargadoCuponTicketProps) {
  const maskId = `encargado-cupon-notch-${useId().replace(/:/g, '')}`;
  const [size, setSize] = useState({ width: 0, height: 0 });

  function handleLayout(event: LayoutChangeEvent) {
    const { width, height } = event.nativeEvent.layout;
    if (width === size.width && height === size.height) return;
    setSize({ width, height });
  }

  return (
    <View
      onLayout={handleLayout}
      style={[styles.ticket, !isActive && styles.ticketMuted]}
    >
      <View pointerEvents="none" style={styles.dropShadow} />
      {size.width > 0 && size.height > 0 ? (
        <TicketSilhouette height={size.height} maskId={maskId} width={size.width} />
      ) : null}

      <Stack gap="sm" style={styles.content}>
        <Inline align="flex-start" justify="space-between" style={styles.header}>
          <Inline gap="sm" style={styles.titleRow}>
            <View style={[styles.iconWrap, isActive ? styles.iconWrapActive : styles.iconWrapMuted]}>
              <AppIcon color={isActive ? colors.primary : colors.textMuted} name={icon} size={16} />
            </View>
            <AppText numberOfLines={2} style={styles.title} variant="bodyMedium">
              {title}
            </AppText>
          </Inline>
          <View style={styles.badgeWrap}>
            <Badge tone={isActive ? 'success' : 'neutral'}>{estadoLabel}</Badge>
          </View>
        </Inline>

        <AppText muted variant="caption">
          {meta}
        </AppText>

        {onEdit || onAction ? (
          <Inline gap="sm" style={styles.actionsRow}>
            {onEdit ? (
              <Button
                icon="pencil-outline"
                loading={editLoading}
                onPress={onEdit}
                size="sm"
                style={styles.actionButton}
                variant="secondary"
              >
                Editar
              </Button>
            ) : null}
            {onAction ? (
              <Button
                icon={actionIcon}
                loading={actionLoading}
                onPress={onAction}
                size="sm"
                style={styles.actionButton}
                variant={isActive ? 'secondary' : 'primary'}
              >
                {actionLabel}
              </Button>
            ) : null}
          </Inline>
        ) : null}
      </Stack>
    </View>
  );
}

function TicketSilhouette({
  width,
  height,
  maskId,
}: {
  width: number;
  height: number;
  maskId: string;
}) {
  const midY = height / 2;
  return (
    <Svg height={height} pointerEvents="none" style={StyleSheet.absoluteFill} width={width}>
      <Defs>
        <Mask height={height} id={maskId} maskUnits="userSpaceOnUse" width={width} x={0} y={0}>
          <Rect
            fill="#FFFFFF"
            height={height}
            rx={radius.xl}
            ry={radius.xl}
            width={width}
          />
          <Circle cx={0} cy={midY} fill="#000000" r={NOTCH_RADIUS} />
          <Circle cx={width} cy={midY} fill="#000000" r={NOTCH_RADIUS} />
        </Mask>
      </Defs>
      <Rect
        fill={colors.surface}
        height={height}
        mask={`url(#${maskId})`}
        rx={radius.xl}
        ry={radius.xl}
        stroke={colors.border}
        strokeWidth={StyleSheet.hairlineWidth}
        width={width}
      />
    </Svg>
  );
}

const styles = StyleSheet.create({
  ticket: {
    // Sin overflow:hidden — la máscara SVG corta las mordidas; el clip las cuadraría.
    position: 'relative',
    padding: spacing.lg,
  },
  dropShadow: {
    position: 'absolute',
    // Inset para que no se vea por las mordidas laterales.
    left: NOTCH_RADIUS + 2,
    right: NOTCH_RADIUS + 2,
    top: 4,
    bottom: 0,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    ...Platform.select({
      ios: {
        shadowColor: '#0F172A',
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 0.14,
        shadowRadius: 10,
      },
      android: {
        elevation: 4,
      },
      default: {},
    }),
  },
  ticketMuted: {
    opacity: 0.88,
  },
  content: {
    zIndex: 1,
  },
  iconWrap: {
    width: 28,
    height: 28,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconWrapActive: {
    backgroundColor: colors.primarySoft,
  },
  iconWrapMuted: {
    backgroundColor: colors.surfaceElevated,
  },
  header: {
    width: '100%',
  },
  titleRow: {
    flex: 1,
    minWidth: 0,
  },
  badgeWrap: {
    flexShrink: 0,
    maxWidth: '40%',
  },
  title: {
    flexShrink: 1,
    minWidth: 0,
  },
  actionButton: {
    flex: 1,
    minWidth: 0,
    alignSelf: 'stretch',
  },
  actionsRow: {
    width: '100%',
  },
});
