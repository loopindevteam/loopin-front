import { useState } from 'react';
import { StyleSheet } from 'react-native';
import { AppText, Button, Card, Divider, Stack, TextField } from '@/components/ui';
import { colors } from '@/theme/tokens';
import {
  normalizePointsCodeInput,
  validatePointsCodeInput,
} from './pointsCodeRedemption';

type PointsCodeRedemptionCardProps = {
  isOffline: boolean;
  isRedeeming: boolean;
  errorMessage?: string | null;
  successMessage?: string | null;
  onInputChange?: () => void;
  onViewCredentials?: () => void;
  onRedeem: (code: string) => Promise<void>;
};

export function PointsCodeRedemptionCard({
  isOffline,
  isRedeeming,
  errorMessage,
  successMessage,
  onInputChange,
  onViewCredentials,
  onRedeem,
}: PointsCodeRedemptionCardProps) {
  const [code, setCode] = useState('');
  const [fieldError, setFieldError] = useState<string | null>(null);
  const [isConfirming, setIsConfirming] = useState(false);
  const normalizedCode = normalizePointsCodeInput(code);

  function startConfirm() {
    const validation = validatePointsCodeInput(code);
    if (!validation.ok) {
      setFieldError(validation.error);
      setIsConfirming(false);
      return;
    }

    setFieldError(null);
    setIsConfirming(true);
  }

  async function confirmRedeem() {
    const validation = validatePointsCodeInput(code);
    if (!validation.ok) {
      setFieldError(validation.error);
      setIsConfirming(false);
      return;
    }

    await onRedeem(validation.code);
    setIsConfirming(false);
    setCode('');
  }

  return (
    <Card elevated>
      <Stack gap="md">
        <Stack gap="xs">
          <AppText variant="subtitle">Sumar puntos con código</AppText>
          <AppText muted>
            Ingresá un código de puntos entregado por un comercio. Esta acción requiere conexión y no se guarda offline.
          </AppText>
        </Stack>

        <TextField
          label="Código de puntos"
          autoCapitalize="characters"
          autoCorrect={false}
          editable={!isRedeeming}
          placeholder="Ej: PUNTOS123"
          value={code}
          error={fieldError}
          onChangeText={(value) => {
            setCode(value);
            setFieldError(null);
            setIsConfirming(false);
            onInputChange?.();
          }}
        />

        {successMessage ? (
          <Stack gap="sm">
            <AppText style={styles.success}>{successMessage}</AppText>
            {onViewCredentials ? (
              <Button variant="secondary" onPress={onViewCredentials}>
                Ver mis credenciales
              </Button>
            ) : null}
          </Stack>
        ) : null}

        {errorMessage ? (
          <AppText variant="caption" style={styles.error}>
            {errorMessage}
          </AppText>
        ) : null}

        {isOffline ? (
          <AppText variant="caption" style={styles.error}>
            Necesitás conexión para sumar puntos con un código.
          </AppText>
        ) : null}

        {!isConfirming ? (
          <Button disabled={isOffline || isRedeeming} onPress={startConfirm}>
            Continuar
          </Button>
        ) : (
          <Stack gap="sm">
            <Divider />
            <AppText muted>
              Confirmá que querés usar el código {normalizedCode}. Si es válido, los puntos se acreditan en tu credencial.
            </AppText>
            <Button loading={isRedeeming} disabled={isOffline} onPress={() => void confirmRedeem()}>
              Confirmar código
            </Button>
            <Button variant="secondary" disabled={isRedeeming} onPress={() => setIsConfirming(false)}>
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
