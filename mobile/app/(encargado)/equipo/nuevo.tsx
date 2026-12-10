// Reconciliación pendiente: docs/MOBILE_RECONCILIACION.md (A-01, C-03, C-10).
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { ApiDomainError } from '@loopin/api-client';
import { createBusinessUserRequestSchema, generateStaffPassword, generateStaffUsername } from '@loopin/api-contracts';
import { AppIcon, AppText, Button, FilterChips, Screen, ScreenHeader, Stack, TextField } from '@/components/ui';
import { useOverlay } from '@/context/OverlayContext';
import { useCreateStaff } from '@/hooks/encargado/useStaffList';
import { useEncargadoTabBarInset } from '@/navigation/EncargadoTabBarInset';
import { colors } from '@/theme/tokens';
import { resolvePlanLimitMutationMessage } from '@/utils/planLimitError';

export default function NuevoEquipoScreen() {
  const router = useRouter();
  const overlay = useOverlay();
  const tabBarInset = useEncargadoTabBarInset();
  const createStaff = useCreateStaff();

  const [nombre, setNombre] = useState('');
  const [apellido, setApellido] = useState('');
  const [email, setEmail] = useState('');
  const [celular, setCelular] = useState('');
  const [tipo, setTipo] = useState<'2' | '4'>('2');
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit() {
    setError(null);

    const username = generateStaffUsername(nombre, apellido);
    const password = generateStaffPassword();

    const parsed = createBusinessUserRequestSchema.safeParse({
      usu_username: username,
      usu_mail: email,
      usu_password: password,
      tip_id: Number(tipo) as 2 | 4,
      usu_cel: celular || undefined,
      es_nom: nombre,
      es_ape: apellido,
    });

    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? 'Revisá los datos ingresados.');
      return;
    }

    try {
      await createStaff.mutateAsync(parsed.data);
      overlay.result({
        variant: 'success',
        title: 'Usuario creado',
        message: `Usuario: ${username}\n\nGuardá la contraseña, no se puede recuperar después.`,
        code: password,
        primaryLabel: 'Listo',
        onPrimary: () => router.back(),
      });
    } catch (mutationError) {
      const planMessage = resolvePlanLimitMutationMessage(mutationError, 'staff');
      if (planMessage) {
        setError(planMessage);
        return;
      }
      if (mutationError instanceof ApiDomainError) {
        setError(mutationError.message);
        return;
      }
      overlay.toast({ message: 'No pudimos crear el usuario.', variant: 'error' });
    }
  }

  return (
    <Screen scroll edges={['left', 'right']} tabBarInset={tabBarInset}>
      <ScreenHeader showBack title="Nuevo miembro" onBack={() => router.back()} />
      <Stack gap="md">
        <FilterChips
          onSelect={setTipo}
          options={[
            { id: '2', label: 'Encargado', icon: 'shield-outline' },
            { id: '4', label: 'Operativo', icon: 'person-outline' },
          ]}
          selected={tipo}
        />
        <TextField
          label="Nombre"
          leftAccessory={<AppIcon color={colors.textMuted} name="person-outline" size={20} />}
          onChangeText={setNombre}
          placeholder="Juan"
          value={nombre}
        />
        <TextField
          label="Apellido"
          leftAccessory={<AppIcon color={colors.textMuted} name="person-outline" size={20} />}
          onChangeText={setApellido}
          placeholder="Pérez"
          value={apellido}
        />
        <TextField
          autoCapitalize="none"
          keyboardType="email-address"
          label="Email"
          leftAccessory={<AppIcon color={colors.textMuted} name="mail-outline" size={20} />}
          onChangeText={setEmail}
          placeholder="juan@email.com"
          value={email}
        />
        <TextField
          keyboardType="phone-pad"
          label="Celular (opcional)"
          leftAccessory={<AppIcon color={colors.textMuted} name="call-outline" size={20} />}
          onChangeText={setCelular}
          placeholder="11 2345-6789"
          value={celular}
        />
        {error ? <AppText style={{ color: colors.danger }}>{error}</AppText> : null}
        <Button icon="person-add-outline" loading={createStaff.isPending} onPress={handleSubmit}>
          Crear usuario
        </Button>
      </Stack>
    </Screen>
  );
}
