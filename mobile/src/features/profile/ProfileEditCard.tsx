import { useEffect, useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import type { Localidad, Provincia } from '@loopin/api-contracts';
import { AppText, Button, Card, Divider, Stack, TextField } from '@/components/ui';
import { colors, radius, spacing } from '@/theme/tokens';
import type { ClienteProfileViewModel } from './profileMapper';
import {
  buildProfileUpdateRequest,
  createProfileEditInitialValues,
  filterLocalidadesByProvincia,
  findProvinciaForLocalidad,
  formatLocalidadLabel,
  formatProvinciaLabel,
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
  const [localidadSearch, setLocalidadSearch] = useState('');

  useEffect(() => {
    setValues(createProfileEditInitialValues(profile, localidades));
  }, [localidades, profile]);

  const selectedProvinciaId = values.provinciaId ?? findProvinciaForLocalidad(localidades, values.localidadId);
  const selectedProvincia = provincias.find((provincia) => provincia.pro_id === selectedProvinciaId);
  const selectedLocalidad = localidades.find((localidad) => localidad.loc_id === values.localidadId);

  const visibleLocalidades = useMemo(() => {
    const byProvincia = filterLocalidadesByProvincia(localidades, selectedProvinciaId);
    const normalizedSearch = localidadSearch.trim().toLowerCase();
    const filtered = normalizedSearch
      ? byProvincia.filter((localidad) => localidad.loc_nom.toLowerCase().includes(normalizedSearch))
      : byProvincia;

    return filtered.slice(0, 10);
  }, [localidadSearch, localidades, selectedProvinciaId]);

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
          value={values.firstName}
          error={errors.firstName}
          onChangeText={(value) => setField('firstName', value)}
        />
        <TextField
          label="Apellido"
          autoCapitalize="words"
          value={values.lastName}
          error={errors.lastName}
          onChangeText={(value) => setField('lastName', value)}
        />
        <TextField
          label="Celular"
          keyboardType="phone-pad"
          value={values.phone}
          error={errors.phone}
          onChangeText={(value) => setField('phone', value.replace(/\D/g, ''))}
        />

        <Divider />

        <Stack gap="sm">
          <AppText variant="caption" muted>
            Provincia {selectedProvincia ? `· ${selectedProvincia.pro_nom}` : ''}
          </AppText>
          <View style={styles.optionWrap}>
            {provincias.map((provincia) => (
              <Button
                key={provincia.pro_id}
                variant={provincia.pro_id === selectedProvinciaId ? 'primary' : 'secondary'}
                onPress={() => {
                  setField('provinciaId', provincia.pro_id);
                  setField('localidadId', 0);
                  setLocalidadSearch('');
                }}
                style={styles.optionButton}
              >
                {formatProvinciaLabel(provincia)}
              </Button>
            ))}
          </View>
        </Stack>

        <TextField
          label="Buscar localidad"
          placeholder="Ej: Córdoba"
          value={localidadSearch}
          onChangeText={setLocalidadSearch}
        />

        <Stack gap="sm">
          <AppText variant="caption" muted>
            Localidad {selectedLocalidad ? `· ${selectedLocalidad.loc_nom}` : ''}
          </AppText>
          {errors.localidadId ? (
            <AppText variant="caption" style={styles.error}>
              {errors.localidadId}
            </AppText>
          ) : null}
          <View style={styles.optionWrap}>
            {visibleLocalidades.map((localidad) => (
              <Button
                key={localidad.loc_id}
                variant={localidad.loc_id === values.localidadId ? 'primary' : 'secondary'}
                onPress={() => {
                  setField('localidadId', localidad.loc_id);
                  setField('provinciaId', localidad.pro_id);
                }}
                style={styles.optionButton}
              >
                {formatLocalidadLabel(localidad)}
              </Button>
            ))}
          </View>
          {visibleLocalidades.length === 0 ? (
            <AppText muted>No encontramos localidades con ese filtro.</AppText>
          ) : null}
        </Stack>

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
  optionWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  optionButton: {
    minHeight: 40,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  error: {
    color: colors.danger,
  },
});
