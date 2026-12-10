// Reconciliación pendiente: docs/MOBILE_RECONCILIACION.md (A-02, C-10).
import { useEffect, useMemo, useRef, useState } from 'react';
import { Pressable, StyleSheet, type TextInput } from 'react-native';
import type { Localidad, Provincia } from '@loopin/api-contracts';
import {
  AppIcon,
  type AppIconName,
  AppText,
  Button,
  Card,
  Divider,
  Inline,
  SearchableSelect,
  Stack,
  TextField,
} from '@/components/ui';
import { colors, radius, spacing } from '@/theme/tokens';
import type { ClienteProfileViewModel } from './profileMapper';
import { ProfileInfoRow } from './ProfileInfoRow';
import {
  buildProfileUpdateRequest,
  createProfileEditInitialValues,
  filterLocalidadesByProvincia,
  findProvinciaForLocalidad,
  validateProfileEditForm,
  type ProfileEditFieldErrors,
  type ProfileEditFormValues,
} from './profileEditForm';

type ProfileEditCardProps = {
  profile: ClienteProfileViewModel;
  isEditing: boolean;
  provincias: Provincia[];
  localidades: Localidad[];
  isSaving: boolean;
  errorMessage?: string | null;
  onEdit: () => void;
  onCancel: () => void;
  onSubmit: (request: ReturnType<typeof buildProfileUpdateRequest>) => Promise<void>;
};

function LockedField({
  label,
  value,
  icon,
  helperText,
}: {
  label: string;
  value: string | null | undefined;
  icon: AppIconName;
  helperText?: string;
}) {
  return (
    <TextField
      label={label}
      value={value?.trim() ? value : 'Sin completar'}
      editable={false}
      helperText={helperText}
      leftAccessory={<AppIcon color={colors.textMuted} name={icon} size={18} />}
      rightAccessory={<AppIcon color={colors.textMuted} name="lock-closed-outline" size={18} />}
    />
  );
}

export function ProfileDataCard({
  profile,
  isEditing,
  provincias,
  localidades,
  isSaving,
  errorMessage,
  onEdit,
  onCancel,
  onSubmit,
}: ProfileEditCardProps) {
  const [values, setValues] = useState<ProfileEditFormValues>(() =>
    createProfileEditInitialValues(profile, localidades)
  );
  const [errors, setErrors] = useState<ProfileEditFieldErrors>({});
  const lastNameRef = useRef<TextInput>(null);
  const phoneRef = useRef<TextInput>(null);

  useEffect(() => {
    setValues(createProfileEditInitialValues(profile, localidades));
  }, [localidades, profile]);

  const selectedProvinciaId =
    values.provinciaId ?? findProvinciaForLocalidad(localidades, values.localidadId);

  const provinciaOptions = useMemo(
    () =>
      provincias.map((provincia) => ({
        id: provincia.pro_id,
        label: provincia.pro_nom,
      })),
    [provincias]
  );

  const localidadOptions = useMemo(
    () =>
      filterLocalidadesByProvincia(localidades, selectedProvinciaId).map((localidad) => ({
        id: localidad.loc_id,
        label: localidad.loc_nom,
      })),
    [localidades, selectedProvinciaId]
  );

  function setField<K extends keyof ProfileEditFormValues>(
    field: K,
    value: ProfileEditFormValues[K]
  ) {
    setValues((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
  }

  async function handleSubmit() {
    const validation = validateProfileEditForm(values);
    if (!validation.ok) {
      setErrors(validation.errors);
      return;
    }

    await onSubmit(buildProfileUpdateRequest(validation.values));
  }

  return (
    <Card elevated={isEditing}>
      <Stack gap={isEditing ? 'lg' : 'md'}>
        <Inline justify="space-between" align="center" gap="md">
          <Stack gap="xs" style={{ flex: 1 }}>
            <AppText variant="subtitle">Datos personales</AppText>
            {isEditing ? (
              <AppText muted>Modificá los datos habilitados y guardá los cambios.</AppText>
            ) : (
              <AppText muted>Nombre, contacto y ubicación de tu cuenta.</AppText>
            )}
          </Stack>
          {!isEditing ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Editar datos personales"
              hitSlop={8}
              onPress={onEdit}
              style={({ pressed }) => [styles.editButton, pressed ? styles.editPressed : null]}
            >
              <AppIcon color={colors.primary} name="create-outline" size={18} />
              <AppText variant="captionMedium" style={styles.editLabel}>
                Editar
              </AppText>
            </Pressable>
          ) : null}
        </Inline>

        {isEditing ? (
          <>
            <TextField
              label="Nombre"
              placeholder="Ej. María"
              autoCapitalize="words"
              returnKeyType="next"
              blurOnSubmit={false}
              textContentType="givenName"
              value={values.firstName}
              error={errors.firstName}
              leftAccessory={<AppIcon color={colors.textMuted} name="person-outline" size={18} />}
              onChangeText={(value) => setField('firstName', value)}
              onSubmitEditing={() => lastNameRef.current?.focus()}
            />
            <TextField
              ref={lastNameRef}
              label="Apellido"
              placeholder="Ej. Gómez"
              autoCapitalize="words"
              returnKeyType="next"
              blurOnSubmit={false}
              textContentType="familyName"
              value={values.lastName}
              error={errors.lastName}
              leftAccessory={<AppIcon color={colors.textMuted} name="person-outline" size={18} />}
              onChangeText={(value) => setField('lastName', value)}
              onSubmitEditing={() => phoneRef.current?.focus()}
            />
            <LockedField
              label="Email"
              value={profile.email}
              icon="mail-outline"
              helperText="El email no se puede editar desde acá."
            />
            <TextField
              ref={phoneRef}
              label="Teléfono"
              placeholder="Ej. 1123456789"
              keyboardType="phone-pad"
              returnKeyType="done"
              textContentType="telephoneNumber"
              value={values.phone}
              error={errors.phone}
              leftAccessory={<AppIcon color={colors.textMuted} name="call-outline" size={18} />}
              onChangeText={(value) => setField('phone', value.replace(/\D/g, ''))}
            />
            <LockedField label="DNI" value={profile.dni} icon="id-card-outline" />
            <LockedField
              label="Fecha de nacimiento"
              value={profile.birthDate}
              icon="calendar-outline"
            />
            <SearchableSelect
              label="Provincia"
              options={provinciaOptions}
              value={selectedProvinciaId}
              placeholder="Elegí una provincia"
              searchPlaceholder="Buscar provincia…"
              onChange={(option) => {
                setField('provinciaId', Number(option.id));
                setField('localidadId', 0);
              }}
            />
            <SearchableSelect
              label="Localidad"
              options={localidadOptions}
              value={values.localidadId > 0 ? values.localidadId : null}
              placeholder={selectedProvinciaId ? 'Elegí una localidad' : 'Primero elegí provincia'}
              searchPlaceholder="Buscar localidad…"
              disabled={!selectedProvinciaId}
              error={errors.localidadId}
              emptyMessage="No encontramos localidades para esa provincia."
              onChange={(option) => {
                setField('localidadId', Number(option.id));
                const matched = localidades.find((item) => item.loc_id === Number(option.id));
                if (matched) setField('provinciaId', matched.pro_id);
              }}
            />

            {errorMessage ? (
              <AppText variant="caption" style={styles.error}>
                {errorMessage}
              </AppText>
            ) : null}

            <Stack gap="sm">
              <Button loading={isSaving} onPress={() => void handleSubmit()}>
                Guardar cambios
              </Button>
              <Button variant="secondary" disabled={isSaving} onPress={onCancel}>
                Cancelar
              </Button>
            </Stack>
          </>
        ) : (
          <>
            <ProfileInfoRow
              icon="person-outline"
              label="Nombre y apellido"
              value={profile.displayName}
            />
            <Divider />
            <ProfileInfoRow icon="mail-outline" label="Email" value={profile.email} />
            <Divider />
            <ProfileInfoRow icon="call-outline" label="Teléfono" value={profile.phone} />
            <Divider />
            <ProfileInfoRow icon="id-card-outline" label="DNI" value={profile.dni} />
            <Divider />
            <ProfileInfoRow
              icon="calendar-outline"
              label="Fecha de nacimiento"
              value={profile.birthDate}
            />
            <Divider />
            <ProfileInfoRow icon="location-outline" label="Localidad" value={profile.location} />
          </>
        )}
      </Stack>
    </Card>
  );
}

const styles = StyleSheet.create({
  editButton: {
    alignItems: 'center',
    backgroundColor: colors.primarySoft,
    borderRadius: radius.lg,
    flexDirection: 'row',
    gap: spacing.xs,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  editPressed: {
    opacity: 0.72,
  },
  editLabel: {
    color: colors.primary,
  },
  error: {
    color: colors.danger,
  },
});
