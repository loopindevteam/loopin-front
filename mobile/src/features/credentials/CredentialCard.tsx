import { Pressable, StyleSheet, View } from 'react-native';
import { Badge, Card, Divider, Inline, Stack, AppText } from '@/components/ui';
import { colors, radius, spacing } from '@/theme/tokens';
import type { ClienteCredentialViewModel } from './credentialMapper';

type CredentialCardProps = {
  credential: ClienteCredentialViewModel;
  onPress?: (credential: ClienteCredentialViewModel) => void;
};

export function CredentialCard({ credential, onPress }: CredentialCardProps) {
  return (
    <Pressable
      accessibilityLabel={`Credencial de ${credential.branchName}, ${credential.pointsLabel}`}
      accessibilityRole={onPress ? 'button' : undefined}
      disabled={!onPress}
      onPress={onPress ? () => onPress(credential) : undefined}
      style={({ pressed }) => [pressed && onPress ? styles.pressed : null]}
    >
      <Card elevated style={styles.card}>
        <Stack gap="md">
          <Inline justify="space-between" align="flex-start" gap="md">
            <Stack gap="xs" style={styles.titleBlock}>
              <AppText variant="subtitle">{credential.branchName}</AppText>
              <AppText muted>{credential.maskedCardNumber}</AppText>
            </Stack>
            <Badge tone={credential.isActive ? 'success' : 'neutral'}>
              {credential.isActive ? 'Activa' : 'Inactiva'}
            </Badge>
          </Inline>

          <View style={styles.pointsPanel}>
            <AppText variant="caption" muted>
              Puntos disponibles
            </AppText>
            <AppText variant="title">{credential.pointsLabel}</AppText>
          </View>

          <Divider />

          <Inline justify="space-between" gap="md">
            <Stack gap="xs" style={styles.metaBlock}>
              <AppText variant="caption" muted>
                Emitida
              </AppText>
              <AppText>{credential.issuedAt ?? 'Sin fecha'}</AppText>
            </Stack>
            <Stack gap="xs" style={styles.metaBlock}>
              <AppText variant="caption" muted>
                Sucursal
              </AppText>
              <AppText>#{credential.sucursalId}</AppText>
            </Stack>
          </Inline>
        </Stack>
      </Card>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  pressed: {
    opacity: 0.86,
  },
  card: {
    overflow: 'hidden',
  },
  titleBlock: {
    flex: 1,
    minWidth: 0,
  },
  pointsPanel: {
    borderRadius: radius.xl,
    backgroundColor: colors.primarySoft,
    padding: spacing.lg,
  },
  metaBlock: {
    flex: 1,
  },
});
