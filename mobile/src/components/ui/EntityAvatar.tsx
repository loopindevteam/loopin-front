import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { AppText } from '@/components/ui/AppText';
import { getEntityInitials } from '@/utils/entityAvatar';
import { colors, radius } from '@/theme/tokens';

export type EntityAvatarShape = 'circle' | 'rounded';
export type EntityAvatarTone = 'plain' | 'soft';

type EntityAvatarProps = {
  /** Seed para iniciales (nombre de comercio o display name). */
  name: string;
  nombre?: string | null;
  apellido?: string | null;
  /** Al registrar / sin perfil: iniciales desde el email. */
  email?: string | null;
  username?: string | null;
  /** Override de iniciales ya calculadas. */
  initials?: string;
  shape?: EntityAvatarShape;
  /**
   * `soft` — chip visible sobre cards blancas (listas).
   * `plain` — fondo surface (hero / fondos de marca).
   */
  tone?: EntityAvatarTone;
  size?: number;
  style?: StyleProp<ViewStyle>;
  label?: string;
};

/**
 * Fallback de iniciales (máx. 2).
 * User → `shape="circle"`; comercio → `shape="rounded"`.
 */
export function EntityAvatar({
  name,
  nombre,
  apellido,
  email,
  username,
  initials: initialsProp,
  shape = 'rounded',
  tone = 'soft',
  size = 44,
  style,
  label,
}: EntityAvatarProps) {
  const initials =
    initialsProp?.trim().slice(0, 2).toUpperCase() ||
    getEntityInitials({ name, nombre, apellido, email, username });
  const fontSize = Math.max(11, Math.round(size * 0.34));

  return (
    <View
      accessibilityLabel={label ?? (name ? name : `Iniciales ${initials}`)}
      accessibilityRole="image"
      style={[
        styles.root,
        tone === 'soft' ? styles.rootSoft : styles.rootPlain,
        {
          width: size,
          height: size,
          borderRadius: shape === 'circle' ? radius.pill : radius.md,
        },
        style,
      ]}
    >
      <AppText style={[styles.initials, { fontSize }]}>{initials}</AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  rootSoft: {
    backgroundColor: colors.primarySoft,
    borderColor: colors.primary + '33',
    borderWidth: StyleSheet.hairlineWidth,
  },
  rootPlain: {
    backgroundColor: colors.surface,
  },
  initials: {
    color: colors.primary,
    fontWeight: '700',
    letterSpacing: 0.4,
  },
});
