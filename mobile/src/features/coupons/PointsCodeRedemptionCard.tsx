import { useState } from 'react';
import { Pressable, StyleSheet } from 'react-native';
import {
  AppIcon,
  AppText,
  Button,
  Card,
  InfoSheet,
  Inline,
  Stack,
  TextField,
} from '@/components/ui';
import { colors } from '@/theme/tokens';
import { validatePointsCodeInput } from './pointsCodeRedemption';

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
  const [infoOpen, setInfoOpen] = useState(false);

  async function handleRedeem() {
    const validation = validatePointsCodeInput(code);
    if (!validation.ok) {
      setFieldError(validation.error);
      return;
    }

    setFieldError(null);
    await onRedeem(validation.code);
    setCode('');
  }

  return (
    <>
      <Card elevated>
        <Stack gap="md">
          <Inline align="center" justify="space-between" gap="sm">
            <AppText variant="subtitle">Sumar puntos</AppText>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Más información"
              hitSlop={8}
              onPress={() => setInfoOpen(true)}
            >
              <AppIcon color={colors.primary} name="information-circle-outline" size={22} />
            </Pressable>
          </Inline>

          <TextField
            label="Código"
            autoCapitalize="characters"
            autoCorrect={false}
            editable={!isRedeeming}
            placeholder="Ej: PUNTOS123"
            returnKeyType="go"
            value={code}
            error={fieldError}
            onChangeText={(value) => {
              setCode(value);
              setFieldError(null);
              onInputChange?.();
            }}
            onSubmitEditing={() => {
              if (!isOffline && !isRedeeming) {
                void handleRedeem();
              }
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
              Necesitás conexión para sumar puntos.
            </AppText>
          ) : null}

          <Button loading={isRedeeming} disabled={isOffline || isRedeeming} onPress={() => void handleRedeem()}>
            Sumar puntos
          </Button>
        </Stack>
      </Card>

      <InfoSheet
        visible={infoOpen}
        title="Cómo sumar puntos"
        onClose={() => setInfoOpen(false)}
        primaryAction={{ label: 'Entendido', onPress: () => setInfoOpen(false) }}
      >
        <AppText muted>
          Ingresá un código de puntos entregado por un comercio. Si es válido, los puntos se acreditan en tu
          credencial.
        </AppText>
        <AppText muted>Esta acción requiere conexión y no se guarda offline.</AppText>
      </InfoSheet>
    </>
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
