// Reconciliación pendiente: docs/MOBILE_RECONCILIACION.md (C-08, C-10, C-12, D-10, D-11).
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable } from 'react-native';
import { ApiDomainError } from '@loopin/api-client';
import {
  AppIcon,
  AppText,
  Button,
  Card,
  Screen,
  ScreenHeader,
  Stack,
  TextField,
} from '@/components/ui';
import { useOverlay } from '@/context/OverlayContext';
import { useCumpleEncargado, useRenovarCumple } from '@/hooks/encargado/useCupones';
import { useEncargadoTabBarInset } from '@/navigation/EncargadoTabBarInset';
import { colors } from '@/theme/tokens';

function generateCumpleCode() {
  const randomPart = Math.random().toString(36).substring(2, 6).toUpperCase();
  return `CUMPLE${randomPart}`.slice(0, 50);
}

export default function RenovarCumpleanosScreen() {
  const router = useRouter();
  const overlay = useOverlay();
  const tabBarInset = useEncargadoTabBarInset();
  const { data: config, isLoading, isError } = useCumpleEncargado();
  const renovar = useRenovarCumple();

  const [codigo, setCodigo] = useState('');
  const [usoMax, setUsoMax] = useState('');
  const [nombre, setNombre] = useState('');
  const [descripcion, setDescripcion] = useState('');
  const [tyc, setTyc] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    if (!config || hydrated) return;
    setCodigo(config.cod_prom_publico ?? '');
    setUsoMax(String(config.cod_prom_cant_def ?? config.cod_prom_uso_max ?? 50));
    setNombre(config.cod_prom_nom ?? '');
    setDescripcion(config.cod_prom_desc ?? '');
    setTyc(config.cod_prom_tyc ?? '');
    setHydrated(true);
  }, [config, hydrated]);

  async function handleSubmit() {
    setError(null);
    if (!config) {
      setError('No hay cupón de cumpleaños para renovar.');
      return;
    }

    const code = codigo.trim().toUpperCase();
    if (code.length < 3 || !/^[A-Z0-9-]+$/.test(code)) {
      setError('Código: mayúsculas, números y guion (mín. 3).');
      return;
    }
    const usos = Number(usoMax);
    if (!Number.isFinite(usos) || usos < 1 || usos > 100_000) {
      setError('Usos máximos inválidos.');
      return;
    }

    try {
      const payload: {
        cod_prom_publico: string;
        cod_prom_uso_max: number;
        cod_prom_nom?: string;
        cod_prom_desc?: string;
        cod_prom_tyc?: string | null;
      } = {
        cod_prom_publico: code,
        cod_prom_uso_max: usos,
      };
      const nom = nombre.trim();
      const desc = descripcion.trim();
      const terms = tyc.trim();
      if (nom) payload.cod_prom_nom = nom;
      if (desc) payload.cod_prom_desc = desc;
      payload.cod_prom_tyc = terms === '' ? null : terms;

      await renovar.mutateAsync(payload);
      overlay.toast({ message: 'Cupón de cumpleaños renovado.', variant: 'success' });
      router.back();
    } catch (mutationError) {
      if (mutationError instanceof ApiDomainError) {
        setError(mutationError.message);
        return;
      }
      overlay.toast({ message: 'No pudimos renovar el cupón.', variant: 'error' });
    }
  }

  if (isLoading) {
    return (
      <Screen edges={['left', 'right']} tabBarInset={tabBarInset}>
        <ScreenHeader showBack title="Renovar cumpleaños" onBack={() => router.back()} />
        <AppText muted>Cargando…</AppText>
      </Screen>
    );
  }

  if (isError || !config) {
    return (
      <Screen edges={['left', 'right']} tabBarInset={tabBarInset}>
        <ScreenHeader showBack title="Renovar cumpleaños" onBack={() => router.back()} />
        <AppText muted>No hay cupón de cumpleaños configurado.</AppText>
      </Screen>
    );
  }

  return (
    <Screen scroll edges={['left', 'right']} tabBarInset={tabBarInset}>
      <ScreenHeader showBack title="Renovar cumpleaños" onBack={() => router.back()} />
      <Stack gap="md">
        <Card>
          <Stack gap="xs">
            <AppText variant="captionMedium">{config.pro_nom}</AppText>
            <AppText muted variant="caption">
              Al renovar se activa de inmediato. La expiración queda en el 1/1 del año siguiente.
            </AppText>
          </Stack>
        </Card>
        <TextField
          autoCapitalize="characters"
          label="Código público"
          leftAccessory={<AppIcon color={colors.textMuted} name="barcode-outline" size={20} />}
          onChangeText={setCodigo}
          placeholder="CUMPLEABCD"
          rightAccessory={
            <Pressable
              accessibilityLabel="Generar código"
              accessibilityRole="button"
              hitSlop={8}
              onPress={() => setCodigo(generateCumpleCode())}
            >
              <AppIcon color={colors.primary} name="refresh-outline" size={22} />
            </Pressable>
          }
          value={codigo}
        />
        <TextField
          keyboardType="number-pad"
          label="Usos máximos"
          leftAccessory={<AppIcon color={colors.textMuted} name="people-outline" size={20} />}
          onChangeText={setUsoMax}
          placeholder="50"
          value={usoMax}
        />
        <TextField
          label="Nombre (opcional)"
          onChangeText={setNombre}
          placeholder="Regalo de cumpleaños"
          value={nombre}
        />
        <TextField
          label="Descripción (opcional)"
          onChangeText={setDescripcion}
          placeholder="Beneficio de cumpleaños"
          value={descripcion}
        />
        <TextField
          label="Términos (vacío limpia)"
          multiline
          onChangeText={setTyc}
          placeholder="TyC…"
          value={tyc}
        />
        {error ? <AppText style={{ color: colors.danger }}>{error}</AppText> : null}
        <Button icon="refresh-outline" loading={renovar.isPending} onPress={handleSubmit}>
          Renovar cupón
        </Button>
      </Stack>
    </Screen>
  );
}
