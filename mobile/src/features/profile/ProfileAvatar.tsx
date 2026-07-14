import { StyleSheet, View } from 'react-native';
import { AppText } from '@/components/ui';
import { colors, radius, spacing } from '@/theme/tokens';

type ProfileAvatarProps = {
  initials: string;
};

export function ProfileAvatar({ initials }: ProfileAvatarProps) {
  return (
    <View
      accessibilityLabel={`Iniciales ${initials}`}
      accessibilityRole="image"
      style={styles.root}
    >
      <AppText variant="subtitle" style={styles.text}>
        {initials}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    alignItems: 'center',
    justifyContent: 'center',
    width: 64,
    height: 64,
    borderRadius: radius.pill,
    backgroundColor: colors.primary,
    marginBottom: spacing.sm,
  },
  text: {
    color: colors.text,
  },
});
