// Reconciliación pendiente: docs/MOBILE_RECONCILIACION.md (A-01, C-03, C-10).
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable } from 'react-native';
import { ApiDomainError } from '@loopin/api-client';
import { ventaCreateFormSchema, type ClienteCompraSearchResult } from '@loopin/api-contracts';
import { AppIcon, AppText, Button, Screen, ScreenHeader, Stack, TextField } from '@/components/ui';
import { ClienteCompraSearchField } from '@/components/features/sales/ClienteCompraSearchField';
import { useOverlay } from '@/context/OverlayContext';
import { useCreateVenta } from '@/hooks/encargado/useVentas';
import { useEncargadoTabBarInset } from '@/navigation/EncargadoTabBarInset';
import { colors } from '@/theme/tokens';
import { generateRandomTicket } from '@/utils/generateRandomTicket';
import { resolvePlanLimitMutationMessage } from '@/utils/planLimitError';

export default function NuevaVentaScreen() {
  const router = useRouter();
  const overlay = useOverlay();
  const tabBarInset = useEncargadoTabBarInset();
  const createVenta = useCreateVenta();
  const [cliente, setCliente] = useState<ClienteCompraSearchResult | null>(null);
  const [ticket, setTicket] = useState('');
  const [monto, setMonto] = useState('');
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit() {
    setError(null);

    if (!cliente) {
      setError('Buscá y seleccioná un cliente.');
      return;
    }

    const parsed = ventaCreateFormSchema.safeParse({ com_nro_ticket: ticket, com_monto: monto });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? 'Revisá los datos ingresados.');
      return;
    }

    try {
      await createVenta.mutateAsync({
        cli_id: cliente.cli_id,
        com_nro_ticket: parsed.data.com_nro_ticket,
        com_monto: parsed.data.com_monto,
      });
      router.back();
    } catch (mutationError) {
      const planMessage = resolvePlanLimitMutationMessage(mutationError, 'venta');
      if (planMessage) {
        setError(planMessage);
        return;
      }
      if (mutationError instanceof ApiDomainError) {
        setError(mutationError.message);
        return;
      }
      overlay.toast({ message: 'No pudimos registrar la venta.', variant: 'error' });
    }
  }

  return (
    <Screen scroll edges={['left', 'right']} tabBarInset={tabBarInset}>
      <ScreenHeader showBack title="Nueva venta" onBack={() => router.back()} />
      <Stack gap="md">
        <ClienteCompraSearchField onSelect={setCliente} selected={cliente} />
        <TextField
          autoCapitalize="characters"
          label="Número de ticket"
          leftAccessory={<AppIcon color={colors.textMuted} name="receipt-outline" size={20} />}
          onChangeText={setTicket}
          placeholder="T-123456"
          rightAccessory={
            <Pressable
              accessibilityLabel="Generar ticket aleatorio"
              accessibilityRole="button"
              hitSlop={8}
              onPress={() => setTicket(generateRandomTicket())}
            >
              <AppIcon color={colors.primary} name="refresh-outline" size={22} />
            </Pressable>
          }
          value={ticket}
        />
        <TextField
          keyboardType="decimal-pad"
          label="Monto"
          leftAccessory={<AppIcon color={colors.textMuted} name="cash-outline" size={20} />}
          onChangeText={setMonto}
          placeholder="1500.50"
          value={monto}
        />
        {error ? <AppText style={{ color: colors.danger }}>{error}</AppText> : null}
        <Button icon="checkmark-circle" loading={createVenta.isPending} onPress={handleSubmit}>
          Registrar venta
        </Button>
      </Stack>
    </Screen>
  );
}
