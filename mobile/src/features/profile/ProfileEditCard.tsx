import { useEffect, useMemo, useRef, useState } from 'react';
import { StyleSheet, type TextInput } from 'react-native';
import type { Localidad, Provincia } from '@loopin/api-contracts';
import { AppText, Button, Card, Divider, SearchableSelect, Stack, TextField } from '@/components/ui';
import { colors } from '@/theme/tokens';
import type { ClienteProfileViewModel } from './profileMapper';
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
  provincias: Provincia[];
  localidades: Localidad[];
  isSaving: boolean;
  errorMessage?: string | null;
  onCancel: () => void;
  onSubmit: (request: ReturnType<typeof buildProfileUpdateRequest>) => Promise<void>;
};

export function ProfileEditCard({
  profile,
  provincias,
  localidades,
  isSaving,
  errorMessage,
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

  const selectedProvinciaId = values.provinciaId ?? findProvinciaForLocalidad(localidades, values.localidadId);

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

  function setField<K extends keyof ProfileEditFormValues>(field: K, value: ProfileEditFormValues[K]) {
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
    <Card elevated>
      <Stack gap="lg">
        <Stack gap="xs">
          <AppText variant="subtitle">Editar perfil</AppText>
          <AppText muted>Actualizá datos básicos y resolvé tu ubicación real.</AppText>
        </Stack>

        <TextField
          label="Nombre"
          autoCapitalize="words"
          returnKeyType="next"
          blurOnSubmit={false}
          textContentType="givenName"
          value={values.firstName}
          error={errors.firstName}
          onChangeText={(value) => setField('firstName', value)}
          onSubmitEditing={() => lastNameRef.current?.focus()}
        />
        <TextField
          ref={lastNameRef}
          label="Apellido"
          autoCapitalize="words"
          returnKeyType="next"
          blurOnSubmit={false}
          textContentType="familyName"
          value={values.lastName}
          error={errors.lastName}
          onChangeText={(value) => setField('lastName', value)}
          onSubmitEditing={() => phoneRef.current?.focus()}
        />
        <TextField
          ref={phoneRef}
          label="Celular"
          keyboardType="phone-pad"
          returnKeyType="done"
          textContentType="telephoneNumber"
          value={values.phone}
          error={errors.phone}
          onChangeText={(value) => setField('phone', value.replace(/\D/g, ''))}
          onSubmitEditing={() => {
            if (!isSaving) {
              void handleSubmit();
            }
          }}
        />

        <Divider />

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

        <Button loading={isSaving} onPress={() => void handleSubmit()}>
          Guardar cambios
        </Button>
        <Button variant="secondary" onPress={onCancel}>
          Cancelar
        </Button>
      </Stack>
    </Card>
  );
}

const styles = StyleSheet.create({
  error: {
    color: colors.danger,
  },
});
