import { Pressable, StyleSheet, View } from 'react-native';
import { AppText } from '@/components/ui';
import { colors, spacing } from '@/theme/tokens';

type AuthLinkProps = {
  label: string;
  onPress: () => void;
  prefix?: string;
};

export function AuthLink({ label, onPress, prefix }: AuthLinkProps) {
  return (
    <View style={styles.row}>
      {prefix ? <AppText variant="caption" muted>{prefix} </AppText> : null}
      <Pressable
        accessibilityRole="link"
        accessibilityLabel={label}
        hitSlop={8}
        onPress={onPress}
        style={({ pressed }) => pressed ? styles.pressed : null}
      >
        <AppText variant="captionMedium" style={styles.link}>{label}</AppText>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'center',
    minHeight: 22,
    paddingHorizontal: spacing.xs,
  },
  link: {
    color: colors.primary,
  },
  pressed: {
    opacity: 0.55,
  },
});
