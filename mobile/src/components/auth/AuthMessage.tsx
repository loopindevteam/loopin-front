import { StyleSheet, View } from 'react-native';
import { AppIcon, AppText } from '@/components/ui';
import { colors, radius, spacing } from '@/theme/tokens';

type AuthMessageProps = {
  children: string;
  tone?: 'error' | 'warning';
};

// DESIGN.md §5.4: "un estado DEBE combinar color con texto y, cuando ayude
// a escanear, ícono o forma" — antes el tono solo se comunicaba con el
// color de fondo/texto, sin ícono.
export function AuthMessage({ children, tone = 'error' }: AuthMessageProps) {
  const isWarning = tone === 'warning';
  return (
    <View
      accessibilityRole="alert"
      style={[styles.root, isWarning ? styles.warning : styles.error]}
    >
      <AppIcon
        color={isWarning ? colors.text : colors.danger}
        name={isWarning ? 'warning-outline' : 'alert-circle'}
        size={18}
      />
      <AppText
        variant="caption"
        style={[styles.text, isWarning ? styles.warningText : styles.errorText]}
      >
        {children}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    alignItems: 'flex-start',
    borderRadius: radius.md,
    flexDirection: 'row',
    gap: spacing.sm,
    padding: spacing.md,
  },
  error: {
    backgroundColor: colors.dangerSoft,
  },
  warning: {
    backgroundColor: colors.warningSoft,
  },
  text: {
    flex: 1,
    textAlign: 'left',
  },
  errorText: {
    color: colors.danger,
  },
  warningText: {
    color: colors.text,
  },
});
