import { Pressable, StyleSheet, View } from 'react-native';
import { AppText } from '@/components/ui';
import { colors, radius, spacing, typography } from '@/theme/tokens';
import { GoogleIcon } from './GoogleIcon';

type SocialSignInButtonProps = {
  onPress: () => void;
  disabled?: boolean;
  loading?: boolean;
};

export function SocialSignInButton({ onPress, disabled = false, loading = false }: SocialSignInButtonProps) {
  return (
    <Pressable
      accessibilityLabel="Continuar con Google"
      accessibilityRole="button"
      accessibilityState={{ disabled, busy: loading }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [styles.button, pressed ? styles.pressed : null, disabled ? styles.disabled : null]}
    >
      <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={styles.googleMark}>
        <GoogleIcon size={20} />
      </View>
      <AppText style={styles.label}>{loading ? 'Conectando con Google…' : 'Continuar con Google'}</AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: radius.lg,
    borderWidth: 1,
    flexDirection: 'row',
    justifyContent: 'center',
    minHeight: 48,
    paddingHorizontal: spacing.lg,
  },
  pressed: {
    opacity: 0.75,
  },
  disabled: { opacity: 0.55 },
  googleMark: {
    alignItems: 'center',
    height: 24,
    justifyContent: 'center',
    marginRight: spacing.md,
    overflow: 'visible',
    width: 24,
  },
  label: {
    ...typography.button,
    color: colors.text,
  },
});
