// Reconciliación pendiente: docs/MOBILE_RECONCILIACION.md (A-02).
import { forwardRef, useMemo, useState } from 'react';
import { Pressable, StyleSheet, View, type TextInput, type TextInputProps } from 'react-native';
import {
  evaluatePasswordRules,
  getPasswordStrength,
  type PasswordStrength,
} from '@loopin/auth-core';
import { AppIcon, AppText, TextField } from '@/components/ui';
import { colors, spacing } from '@/theme/tokens';

type RegisterPasswordFieldProps = Omit<TextInputProps, 'secureTextEntry'> & {
  label?: string;
  error?: string | null;
  value: string;
};

function strengthIcon(strength: PasswordStrength) {
  switch (strength) {
    case 'strong':
      return { name: 'checkmark-circle' as const, color: colors.success };
    case 'regular':
      return { name: 'alert-circle' as const, color: colors.warning };
    case 'weak':
      return { name: 'close-circle' as const, color: colors.danger };
    default:
      return null;
  }
}

export const RegisterPasswordField = forwardRef<TextInput, RegisterPasswordFieldProps>(
  function RegisterPasswordField({ label = 'Contraseña', error, value, ...props }, ref) {
    const [isVisible, setIsVisible] = useState(false);
    const rules = useMemo(() => evaluatePasswordRules(value), [value]);
    const strength = useMemo(() => getPasswordStrength(value, rules), [rules, value]);
    const icon = strengthIcon(strength);

    return (
      <View style={styles.root}>
        <TextField
          ref={ref}
          {...props}
          error={error}
          label={label}
          secureTextEntry={!isVisible}
          value={value}
          rightAccessory={
            <View style={styles.accessoryRow}>
              {icon ? (
                <AppIcon color={icon.color} name={icon.name} size={18} />
              ) : null}
              <Pressable
                accessibilityLabel={isVisible ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                accessibilityRole="button"
                hitSlop={8}
                onPress={() => setIsVisible((current) => !current)}
                style={styles.eyeButton}
              >
                <AppIcon
                  color={colors.textMuted}
                  name={isVisible ? 'eye-off-outline' : 'eye-outline'}
                  size={18}
                />
              </Pressable>
            </View>
          }
        />

        {value ? (
          <View style={styles.rules}>
            {rules.map((rule) => (
              <View key={rule.id} style={styles.ruleRow}>
                <AppIcon
                  color={rule.passed ? colors.success : colors.textMuted}
                  name={rule.passed ? 'checkmark-circle' : 'ellipse-outline'}
                  size={14}
                />
                <AppText
                  variant="caption"
                  style={[styles.ruleLabel, rule.passed ? styles.rulePassed : styles.rulePending]}
                >
                  {rule.label}
                </AppText>
              </View>
            ))}
          </View>
        ) : null}
      </View>
    );
  }
);

type RegisterConfirmPasswordFieldProps = Omit<TextInputProps, 'secureTextEntry'> & {
  label?: string;
  error?: string | null;
  password: string;
  value: string;
};

export const RegisterConfirmPasswordField = forwardRef<TextInput, RegisterConfirmPasswordFieldProps>(
  function RegisterConfirmPasswordField(
    { label = 'Confirmar contraseña', error, password, value, ...props },
    ref
  ) {
    const [isVisible, setIsVisible] = useState(false);
    const hasValue = value.length > 0;
    const matches = hasValue && password === value;

    return (
      <View style={styles.root}>
        <TextField
          ref={ref}
          {...props}
          error={error}
          label={label}
          secureTextEntry={!isVisible}
          value={value}
          rightAccessory={
            <Pressable
              accessibilityLabel={isVisible ? 'Ocultar contraseña' : 'Mostrar contraseña'}
              accessibilityRole="button"
              hitSlop={8}
              onPress={() => setIsVisible((current) => !current)}
              style={styles.eyeButton}
            >
              <AppIcon
                color={colors.textMuted}
                name={isVisible ? 'eye-off-outline' : 'eye-outline'}
                size={18}
              />
            </Pressable>
          }
        />

        {hasValue ? (
          <View style={styles.ruleRow}>
            <AppIcon
              color={matches ? colors.success : colors.danger}
              name={matches ? 'checkmark-circle' : 'close-circle'}
              size={14}
            />
            <AppText
              variant="caption"
              style={[styles.ruleLabel, matches ? styles.rulePassed : styles.ruleFailed]}
            >
              {matches ? 'Las contraseñas coinciden' : 'No coinciden'}
            </AppText>
          </View>
        ) : null}
      </View>
    );
  }
);

const styles = StyleSheet.create({
  root: {
    gap: spacing.xs,
  },
  accessoryRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: spacing.xs,
    paddingRight: spacing.xs,
  },
  eyeButton: {
    alignItems: 'center',
    height: 36,
    justifyContent: 'center',
    width: 36,
  },
  rules: {
    gap: spacing.xs,
    paddingHorizontal: spacing.xs,
  },
  ruleRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: spacing.xs,
  },
  ruleLabel: {
    flexShrink: 1,
  },
  rulePassed: {
    color: colors.success,
  },
  rulePending: {
    color: colors.textMuted,
  },
  ruleFailed: {
    color: colors.danger,
  },
});
