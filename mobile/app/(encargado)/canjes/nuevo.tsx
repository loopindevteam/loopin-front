// Reconciliación pendiente: docs/MOBILE_RECONCILIACION.md (A-01, C-05, C-10).
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable } from 'react-native';
import { ApiDomainError } from '@loopin/api-client';
import {
  canjeValidarFormSchema,
  type ClienteCompraSearchResult,
} from '@loopin/api-contracts';
import { ClienteCompraSearchField } from '@/components/features/sales/ClienteCompraSearchField';
import { AppIcon, AppText, Button, Card, Screen, ScreenHeader, Stack, TextField } from '@/components/ui';
import { useOverlay } from '@/context/OverlayContext';
import {
  useCanjearCodigoCliente,
  useCanjearCodigoPromocion,
  useValidarCodigoCliente,
  useValidarCodigoPromocion,
} from '@/hooks/encargado/useCanjes';
import { useEncargadoTabBarInset } from '@/navigation/EncargadoTabBarInset';
import { colors } from '@/theme/tokens';
import { generateRandomTicket } from '@/utils/generateRandomTicket';

type CanjeKind = 'cliente' | 'promocion';

type ValidatedCanje = {
  kind: CanjeKind;
  nombre: string;
  cliente: string;
};

export default function NuevoCanjeScreen() {
  const router = useRouter();
  const overlay = useOverlay();
  const tabBarInset = useEncargadoTabBarInset();
  const [cliente, setCliente] = useState<ClienteCompraSearchResult | null>(null);
  const [dniForAlta, setDniForAlta] = useState<string | null>(null);
  const [codigo, setCodigo] = useState('');
  const [nroTicket, setNroTicket] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [validated, setValidated] = useState<ValidatedCanje | null>(null);

  const validarPromocion = useValidarCodigoPromocion();
  const validarCliente = useValidarCodigoCliente();
  const canjearPromocion = useCanjearCodigoPromocion();
  const canjearCliente = useCanjearCodigoCliente();

  async function handleValidar() {
    setError(null);
    setValidated(null);

    if (!cliente) {
      setError('Buscá y seleccioná un cliente por DNI.');
      return;
    }
    if (!dniForAlta) {
      setError('Buscá al cliente por DNI para validar el canje.');
      return;
    }

    const parsed = canjeValidarFormSchema.safeParse({
      codigo,
      dni: dniForAlta,
      nroTicket,
    });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? 'Revisá los datos ingresados.');
      return;
    }

    // Paridad web: probar código-cliente y, si falla, promocional.
    try {
      const result = await validarCliente.mutateAsync({
        codigo: parsed.data.codigo,
        dni: parsed.data.dni,
      });
      setValidated({
        kind: 'cliente',
        nombre: result.codigo_cliente.pro_nom,
        cliente: `${result.codigo_cliente.cli_nom} ${result.codigo_cliente.cli_ape}`,
      });
      return;
    } catch {
      // seguir con promocional
    }

    try {
      const result = await validarPromocion.mutateAsync({
        codigo: parsed.data.codigo,
        dni: parsed.data.dni,
      });
      setValidated({
        kind: 'promocion',
        nombre: result.codigo_promocional.cod_prom_nom,
        cliente: `${result.cliente.cli_nom} ${result.cliente.cli_ape}`,
      });
    } catch (validationError) {
      setValidated(null);
      if (validationError instanceof ApiDomainError) {
        setError(validationError.message);
        return;
      }
      setError('Código no válido. Verificá el código y DNI ingresados.');
    }
  }

  async function handleConfirmar() {
    if (!dniForAlta || !validated) return;

    const parsed = canjeValidarFormSchema.safeParse({
      codigo,
      dni: dniForAlta,
      nroTicket,
    });
    if (!parsed.success) return;

    try {
      if (validated.kind === 'cliente') {
        await canjearCliente.mutateAsync({
          usu_dni: parsed.data.dni,
          cod_publico: parsed.data.codigo,
          cod_nro_ticket: parsed.data.nroTicket,
        });
      } else {
        await canjearPromocion.mutateAsync({
          usu_dni: parsed.data.dni,
          cod_publico: parsed.data.codigo,
          cod_nro_ticket: parsed.data.nroTicket,
        });
      }
      router.back();
    } catch (confirmError) {
      if (confirmError instanceof ApiDomainError) {
        setError(confirmError.message);
        return;
      }
      overlay.toast({ message: 'No pudimos confirmar el canje.', variant: 'error' });
    }
  }

  const isValidating = validarPromocion.isPending || validarCliente.isPending;
  const isConfirming = canjearPromocion.isPending || canjearCliente.isPending;

  return (
    <Screen scroll edges={['left', 'right']} tabBarInset={tabBarInset}>
      <ScreenHeader showBack title="Nuevo canje" onBack={() => router.back()} />
      <Stack gap="md">
        <ClienteCompraSearchField
          mode="dni"
          onSelect={(next, meta) => {
            setCliente(next);
            setDniForAlta(meta?.dniForAlta ?? null);
            setValidated(null);
            setError(null);
          }}
          selected={cliente}
        />
        <TextField
          autoCapitalize="characters"
          label="Código"
          leftAccessory={<AppIcon color={colors.textMuted} name="scan-outline" size={20} />}
          onChangeText={(value) => {
            setCodigo(value);
            setValidated(null);
          }}
          placeholder="ABCD1234"
          value={codigo}
        />
        <TextField
          autoCapitalize="characters"
          label="Número de ticket"
          leftAccessory={<AppIcon color={colors.textMuted} name="receipt-outline" size={20} />}
          onChangeText={(value) => {
            setNroTicket(value);
            setValidated(null);
          }}
          placeholder="T-123456"
          rightAccessory={
            <Pressable
              accessibilityLabel="Generar ticket aleatorio"
              accessibilityRole="button"
              hitSlop={8}
              onPress={() => {
                setNroTicket(generateRandomTicket());
                setValidated(null);
              }}
            >
              <AppIcon color={colors.primary} name="refresh-outline" size={22} />
            </Pressable>
          }
          value={nroTicket}
        />
        {error ? <AppText style={{ color: colors.danger }}>{error}</AppText> : null}
        {validated ? (
          <Card>
            <Stack gap="xs">
              <AppText variant="captionMedium">{validated.nombre}</AppText>
              <AppText muted variant="caption">
                {validated.cliente}
              </AppText>
            </Stack>
          </Card>
        ) : null}
        {validated ? (
          <Button icon="checkmark-circle" loading={isConfirming} onPress={handleConfirmar}>
            Confirmar canje
          </Button>
        ) : (
          <Button icon="shield-checkmark-outline" loading={isValidating} onPress={handleValidar}>
            Validar código
          </Button>
        )}
      </Stack>
    </Screen>
  );
}
