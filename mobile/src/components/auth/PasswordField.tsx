import { forwardRef, useState } from 'react';
import { Pressable, StyleSheet, type TextInput, type TextInputProps } from 'react-native';
import { AppIcon, TextField } from '@/components/ui';
import { colors } from '@/theme/tokens';

type PasswordFieldProps = Omit<TextInputProps, 'secureTextEntry'> & {
  label?: string;
  error?: string | null;
};

export const PasswordField = forwardRef<TextInput, PasswordFieldProps>(function PasswordField(
  { label = 'Contraseña', error, style, ...props },
  ref
) {
  const [isVisible, setIsVisible] = useState(false);

  return (
    <TextField
      ref={ref}
      {...props}
      error={error}
      label={label}
      secureTextEntry={!isVisible}
      style={style}
      rightAccessory={
        <Pressable
          accessibilityLabel={isVisible ? 'Ocultar contraseña' : 'Mostrar contraseña'}
          accessibilityRole="button"
          hitSlop={8}
          onPress={() => setIsVisible((current) => !current)}
          style={styles.toggle}
        >
          <AppIcon
            color={colors.textMuted}
            name={isVisible ? 'eye-off-outline' : 'eye-outline'}
            size={18}
          />
        </Pressable>
      }
    />
  );
});

const styles = StyleSheet.create({
  toggle: {
    alignItems: 'center',
    height: 36,
    justifyContent: 'center',
    width: 36,
  },
});
