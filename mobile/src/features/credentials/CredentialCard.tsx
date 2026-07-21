import { Image } from 'expo-image';
import { Pressable, StyleSheet, View } from 'react-native';
import { AppIcon, AppText, Badge, Inline, Stack } from '@/components/ui';
import { colors, radius, resolveBrandColor, spacing } from '@/theme/tokens';
import type { ClienteCredentialViewModel } from './credentialMapper';

type CredentialCardProps = {
  credential: ClienteCredentialViewModel;
  holderName?: string;
  imageUrl?: string | null;
  accentColor?: string | null;
  onPress?: (credential: ClienteCredentialViewModel) => void;
};

export function CredentialCard({
  credential,
  holderName = 'Cliente Loopin',
  imageUrl,
  accentColor,
  onPress,
}: CredentialCardProps) {
  const backgroundColor = resolveBrandColor(accentColor);

  return (
    <Pressable
      accessibilityLabel={`Credencial de ${credential.branchName}, ${credential.pointsLabel}`}
      accessibilityRole={onPress ? 'button' : undefined}
      disabled={!onPress}
      onPress={onPress ? () => onPress(credential) : undefined}
      style={({ pressed }) => [pressed && onPress ? styles.pressed : null]}
    >
      <View style={[styles.card, { backgroundColor }, !credential.isActive && styles.inactive]}>
        <View style={styles.orb} />
        <Stack gap="lg">
          <Inline justify="space-between" align="center" gap="md">
            <View style={[styles.logo, !imageUrl && styles.fallbackLogo]}>
              {imageUrl ? (
                <Image source={{ uri: imageUrl }} contentFit="contain" style={styles.logoImage} />
              ) : (
                <AppIcon color={colors.primary} name="storefront-outline" size={23} />
              )}
            </View>
            <Badge tone={credential.isActive ? 'success' : 'neutral'}>
              {credential.isActive ? 'ACTIVA' : 'INACTIVA'}
            </Badge>
          </Inline>
          <Stack gap="xs">
            <AppText variant="subtitle" numberOfLines={1} style={styles.white}>
              {credential.branchName}
            </AppText>
            <AppText variant="title" style={styles.white}>
              {credential.pointsLabel}
            </AppText>
          </Stack>
          <Inline justify="space-between" align="flex-end" gap="md">
            <Stack gap="xs" style={styles.meta}>
              <AppText variant="caption" style={styles.soft}>
                TITULAR
              </AppText>
              <AppText variant="captionMedium" numberOfLines={1} style={styles.white}>
                {holderName}
              </AppText>
            </Stack>
            <Stack gap="xs" style={styles.number}>
              <AppText variant="caption" style={styles.soft}>
                CREDENCIAL
              </AppText>
              <AppText variant="captionMedium" style={styles.white}>
                {credential.maskedCardNumber}
              </AppText>
            </Stack>
          </Inline>
        </Stack>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  pressed: { opacity: 0.88, transform: [{ scale: 0.99 }] },
  card: {
    aspectRatio: 1.62,
    borderRadius: radius.xl,
    elevation: 5,
    overflow: 'hidden',
    padding: spacing.lg,
    shadowColor: '#110D28',
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.22,
    shadowRadius: 12,
  },
  inactive: { opacity: 0.62 },
  orb: {
    backgroundColor: 'rgba(255,255,255,0.09)',
    borderRadius: 140,
    height: 220,
    position: 'absolute',
    right: -75,
    top: -95,
    width: 220,
  },
  logo: {
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    height: 48,
    justifyContent: 'center',
    overflow: 'hidden',
    padding: spacing.xs,
    width: 48,
  },
  fallbackLogo: { backgroundColor: colors.primarySoft },
  logoImage: { height: '100%', width: '100%' },
  white: { color: colors.surface },
  soft: { color: 'rgba(255,255,255,0.72)' },
  meta: { flex: 1, minWidth: 0 },
  number: { alignItems: 'flex-end' },
});
