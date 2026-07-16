import { StyleSheet, View } from 'react-native';
import { AppText } from '@/components/ui';
import { colors, radius, spacing } from '@/theme/tokens';

type AuthMessageProps = {
  children: string;
  tone?: 'error' | 'warning';
};

export function AuthMessage({ children, tone = 'error' }: AuthMessageProps) {
  return (
    <View
      accessibilityRole="alert"
      style={[styles.root, tone === 'warning' ? styles.warning : styles.error]}
    >
      <AppText
        variant="caption"
        style={[styles.text, tone === 'warning' ? styles.warningText : styles.errorText]}
      >
        {children}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    borderRadius: radius.md,
    padding: spacing.md,
  },
  error: {
    backgroundColor: colors.dangerSoft,
  },
  warning: {
    backgroundColor: colors.warningSoft,
  },
  text: {
    textAlign: 'center',
  },
  errorText: {
    color: colors.danger,
  },
  warningText: {
    color: colors.text,
  },
});
