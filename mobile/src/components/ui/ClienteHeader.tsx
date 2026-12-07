import type { Href } from 'expo-router';
import { useRouter } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';
import { goBackOrReplace } from '@/navigation/goBackOrReplace';
import { colors, spacing, typography } from '@/theme/tokens';
import { AppIcon } from './AppIcon';
import { AppText } from './AppText';

type ClienteHeaderProps = {
  title: string;
  onBack?: () => void;
  /** Si no hay historial, a dónde caer. Default: home. */
  fallbackHref?: Href;
  /** En tabs raíz suele ir false. En pantallas de stack: true. */
  showBack?: boolean;
};

export function ClienteHeader({
  title,
  onBack,
  fallbackHref = '/(cliente)/(tabs)/home',
  showBack = true,
}: ClienteHeaderProps) {
  const router = useRouter();

  function handleBack() {
    if (onBack) {
      onBack();
      return;
    }

    goBackOrReplace(router, fallbackHref);
  }

  return (
    <View style={styles.root}>
      {showBack ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Volver desde ${title}`}
          hitSlop={8}
          onPress={handleBack}
          style={({ pressed }) => [styles.backButton, pressed ? styles.pressed : null]}
        >
          <AppIcon color={colors.surface} name="arrow-back" size={22} />
        </Pressable>
      ) : null}
      <AppText numberOfLines={1} style={styles.title}>
        {title.toLocaleUpperCase('es-AR')}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    alignItems: 'center',
    alignSelf: 'stretch',
    backgroundColor: colors.primary,
    borderBottomLeftRadius: 18,
    borderBottomRightRadius: 18,
    flexDirection: 'row',
    marginHorizontal: -spacing.lg,
    minHeight: 68,
    paddingHorizontal: spacing.md,
  },
  backButton: {
    alignItems: 'center',
    height: 44,
    justifyContent: 'center',
    width: 44,
  },
  pressed: {
    opacity: 0.5,
  },
  title: {
    ...typography.button,
    flex: 1,
    letterSpacing: 0.8,
    textAlign: 'left',
    color: colors.surface,
  },
});
