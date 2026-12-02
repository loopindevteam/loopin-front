import type { PropsWithChildren, ReactNode } from 'react';
import { KeyboardAvoidingView, Platform, StyleSheet, View } from 'react-native';
import { AppText, Screen, Stack } from '@/components/ui';
import { colors, radius, spacing } from '@/theme/tokens';
import { AuthLogo } from './AuthLogo';

type AuthLayoutProps = PropsWithChildren<{
  title: string;
  subtitle: string;
  footer?: ReactNode;
}>;

export function AuthLayout({ title, subtitle, children, footer }: AuthLayoutProps) {
  return (
    <Screen scroll>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.keyboard}
      >
        <Stack gap="2xl" justify="center" style={styles.root}>
          <View style={styles.logo}>
            <AuthLogo />
          </View>

          <Stack gap="sm" align="center">
            <AppText variant="title" style={styles.title}>{title}</AppText>
            <AppText muted style={styles.subtitle}>{subtitle}</AppText>
          </Stack>

          <View style={styles.form}>
            <Stack gap="lg">{children}</Stack>
          </View>

          {footer ? <View style={styles.footer}>{footer}</View> : null}
        </Stack>
      </KeyboardAvoidingView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  keyboard: {
    flex: 1,
  },
  root: {
    flexGrow: 1,
    paddingVertical: spacing.xl,
  },
  logo: {
    alignItems: 'center',
  },
  title: {
    color: colors.text,
    textAlign: 'center',
  },
  subtitle: {
    maxWidth: 320,
    textAlign: 'center',
  },
  form: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: radius.xl,
    borderWidth: 1,
    padding: spacing.xl,
    width: '100%',
  },
  footer: {
    alignItems: 'center',
    width: '100%',
  },
});
