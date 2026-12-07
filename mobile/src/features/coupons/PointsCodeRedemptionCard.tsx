import { useState } from 'react';
import { KeyboardAvoidingView, Platform, StyleSheet } from 'react-native';
import { AppText, Button, Stack, TextField } from '@/components/ui';
import { ModalShell } from '@/components/modals/ModalShell';
import { colors } from '@/theme/tokens';
import { validatePointsCodeInput } from './pointsCodeRedemption';

type PointsCodeRedemptionCardProps = {
  isOffline: boolean;
  isRedeeming: boolean;
  errorMessage?: string | null;
  onInputChange?: () => void;
  onRedeem: (code: string) => Promise<void>;
};

/** Puerto de `TengoCodigoPuntosSection.tsx` (web) — botón único que abre el modal con el formulario. */
export function PointsCodeRedemptionCard({
  isOffline,
  isRedeeming,
  errorMessage,
  onInputChange,
  onRedeem,
}: PointsCodeRedemptionCardProps) {
  const [modalOpen, setModalOpen] = useState(false);
  const [code, setCode] = useState('');
  const [fieldError, setFieldError] = useState<string | null>(null);

  function closeModal() {
    setModalOpen(false);
    setCode('');
    setFieldError(null);
  }

  async function handleRedeem() {
    const validation = validatePointsCodeInput(code);
    if (!validation.ok) {
      setFieldError(validation.error);
      return;
    }

    setFieldError(null);
    await onRedeem(validation.code);
    setCode('');
    setModalOpen(false);
  }

  return (
    <>
      <Button icon="ticket-outline" onPress={() => setModalOpen(true)}>
        Tengo un código de puntos!
      </Button>

      <ModalShell visible={modalOpen} onClose={closeModal} placement="bottom" size="md">
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
          <Stack gap="md">
            <Stack gap="xs">
              <AppText variant="subtitle">Sumar puntos</AppText>
              <AppText muted variant="caption">
                Ingresá el código de puntos entregado por un comercio.
              </AppText>
            </Stack>

            <TextField
              autoFocus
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
        </KeyboardAvoidingView>
      </ModalShell>
    </>
  );
}

const styles = StyleSheet.create({
  error: {
    color: colors.danger,
  },
});
