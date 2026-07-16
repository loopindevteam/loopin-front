import { Pressable, StyleSheet, View } from 'react-native';
import { AppText } from '@/components/ui';
import { colors, radius, spacing, typography } from '@/theme/tokens';
import { GoogleIcon } from './GoogleIcon';

type SocialSignInButtonProps = {
  onPress: () => void;
};

export function SocialSignInButton({ onPress }: SocialSignInButtonProps) {
  return (
    <Pressable
      accessibilityLabel="Continuar con Google"
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [styles.button, pressed ? styles.pressed : null]}
    >
      <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={styles.googleMark}>
        <GoogleIcon size={20} />
      </View>
      <AppText style={styles.label}>Continuar con Google</AppText>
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
  googleMark: {
    alignItems: 'center',
    height: 24,
    justifyContent: 'center',
    marginRight: spacing.md,
    width: 24,
  },
  label: {
    ...typography.button,
    color: colors.text,
  },
});
