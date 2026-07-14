import { StyleSheet } from 'react-native';
import { AppText, Badge, Button, Card, Divider, Stack } from '@/components/ui';
import { colors } from '@/theme/tokens';
import type { ClienteCredentialViewModel } from './credentialMapper';

type CredentialEnrollmentCardProps = {
  existingCredential: ClienteCredentialViewModel | null;
  isOffline: boolean;
  isConfirming: boolean;
  isCreating: boolean;
  errorMessage?: string | null;
  successMessage?: string | null;
  onStartConfirm: () => void;
  onCancelConfirm: () => void;
  onConfirm: () => void;
};

export function CredentialEnrollmentCard({
  existingCredential,
  isOffline,
  isConfirming,
  isCreating,
  errorMessage,
  successMessage,
  onStartConfirm,
  onCancelConfirm,
  onConfirm,
}: CredentialEnrollmentCardProps) {
  if (existingCredential) {
    return (
      <Card elevated>
        <Stack gap="md">
          <Badge tone="success">Ya estás adherido</Badge>
          <AppText variant="subtitle">{existingCredential.branchName}</AppText>
          <AppText muted>{existingCredential.maskedCardNumber}</AppText>
          <Divider />
          <AppText variant="title">{existingCredential.pointsLabel}</AppText>
          <AppText muted>Tenés beneficios activos y podés acumular puntos en este comercio.</AppText>
        </Stack>
      </Card>
    );
  }

  return (
    <Card elevated>
      <Stack gap="md">
        <Badge tone="primary">Beneficios</Badge>
        <AppText variant="subtitle">Sumarme a este comercio</AppText>
        <AppText muted>
          Al adherirte activás tu credencial de beneficios para esta sucursal. Desde ese momento podés acumular puntos y acceder a promociones disponibles.
        </AppText>

        {successMessage ? <AppText style={styles.success}>{successMessage}</AppText> : null}

        {errorMessage ? (
          <AppText variant="caption" style={styles.error}>
            {errorMessage}
          </AppText>
        ) : null}

        {isOffline ? (
          <AppText variant="caption" style={styles.error}>
            Necesitás conexión para adherirte a un comercio.
          </AppText>
        ) : null}

        {!isConfirming ? (
          <Button disabled={isOffline || isCreating} onPress={onStartConfirm}>
            Sumarme a este comercio
          </Button>
        ) : (
          <Stack gap="sm">
            <Divider />
            <AppText muted>
              Confirmá que querés activar tus beneficios en esta sucursal.
            </AppText>
            <Button loading={isCreating} disabled={isOffline} onPress={onConfirm}>
              Confirmar adhesión
            </Button>
            <Button variant="secondary" disabled={isCreating} onPress={onCancelConfirm}>
              Cancelar
            </Button>
          </Stack>
        )}
      </Stack>
    </Card>
  );
}

const styles = StyleSheet.create({
  error: {
    color: colors.danger,
  },
  success: {
    color: colors.success,
  },
});
