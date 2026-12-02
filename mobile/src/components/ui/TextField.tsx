import { forwardRef, type ReactNode } from 'react';
import { StyleSheet, TextInput, type TextInputProps, View } from 'react-native';
import { colors, radius, spacing } from '@/theme/tokens';
import { AppText } from './AppText';

type TextFieldProps = TextInputProps & {
  label: string;
  error?: string | null;
  leftAccessory?: ReactNode;
  rightAccessory?: ReactNode;
  /** Short hint under the field (e.g. why a value is locked). */
  helperText?: string | null;
};

export const TextField = forwardRef<TextInput, TextFieldProps>(function TextField(
  { label, error, leftAccessory, rightAccessory, helperText, editable = true, style, ...props },
  ref
) {
  const hasLeftAccessory = Boolean(leftAccessory);
  const hasRightAccessory = Boolean(rightAccessory);
  const isLocked = editable === false;

  return (
    <View style={styles.root}>
      <AppText variant="caption" muted>
        {label}
      </AppText>
      <View style={styles.inputContainer}>
        {hasLeftAccessory ? <View style={styles.leftAccessory}>{leftAccessory}</View> : null}
        <TextInput
          ref={ref}
          accessibilityLabel={label}
          accessibilityState={{ disabled: isLocked }}
          editable={editable}
          selectTextOnFocus={!isLocked}
          {...props}
          placeholderTextColor={colors.textMuted}
          style={[
            styles.input,
            hasLeftAccessory ? styles.inputWithLeftAccessory : null,
            hasRightAccessory ? styles.inputWithRightAccessory : null,
            isLocked ? styles.inputLocked : null,
            error ? styles.inputError : null,
            style,
          ]}
        />
        {hasRightAccessory ? <View style={styles.rightAccessory}>{rightAccessory}</View> : null}
      </View>
      {helperText && !error ? (
        <AppText variant="caption" muted>
          {helperText}
        </AppText>
      ) : null}
      {error ? (
        <AppText
          variant="caption"
          style={styles.error}
          accessibilityLiveRegion="polite"
          accessibilityRole="alert"
        >
          {error}
        </AppText>
      ) : null}
    </View>
  );
});

const styles = StyleSheet.create({
  root: {
    gap: spacing.xs,
  },
  input: {
    minHeight: 48,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    color: colors.text,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  inputLocked: {
    backgroundColor: colors.surfaceElevated,
    borderColor: colors.border,
    color: colors.textMuted,
  },
  inputContainer: {
    position: 'relative',
  },
  inputWithLeftAccessory: {
    paddingLeft: 44,
  },
  inputWithRightAccessory: {
    paddingRight: 72,
  },
  leftAccessory: {
    alignItems: 'center',
    bottom: 0,
    justifyContent: 'center',
    left: spacing.sm,
    position: 'absolute',
    top: 0,
    width: 32,
    zIndex: 2,
  },
  rightAccessory: {
    alignItems: 'center',
    bottom: 0,
    justifyContent: 'center',
    position: 'absolute',
    right: spacing.sm,
    top: 0,
    zIndex: 2,
  },
  inputError: {
    borderColor: colors.danger,
  },
  error: {
    color: colors.danger,
  },
});
