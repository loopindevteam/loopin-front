// Reconciliación pendiente: docs/MOBILE_RECONCILIACION.md (A-02, D-05, D-10).
import { z } from 'zod';
import {
  clienteProfileUpdateRequestSchema,
  type ClienteProfileUpdateRequest,
  type Localidad,
  type Provincia,
} from '@loopin/api-contracts';
import type { ClienteProfileViewModel } from './profileMapper';

export const profileEditFormSchema = z.object({
  firstName: z.string().trim().min(2, 'El nombre debe tener al menos 2 caracteres.'),
  lastName: z.string().trim().min(2, 'El apellido debe tener al menos 2 caracteres.'),
  phone: z.string()
    .trim()
    .regex(/^\d{8,15}$/, 'El celular debe tener sólo números, entre 8 y 15 dígitos.'),
  provinciaId: z.number().int().positive().optional(),
  localidadId: z.number().int().positive('Elegí una localidad.'),
});

export type ProfileEditFormValues = z.infer<typeof profileEditFormSchema>;
export type ProfileEditFieldErrors = Partial<Record<keyof ProfileEditFormValues, string>>;

export function createProfileEditInitialValues(
  profile: ClienteProfileViewModel | null,
  localidades: Localidad[]
): ProfileEditFormValues {
  const matchedLocalidad = profile?.location
    ? localidades.find((localidad) => localidad.loc_nom === profile.location)
    : undefined;

  return {
    firstName: profile?.firstName ?? '',
    lastName: profile?.lastName ?? '',
    phone: digitsOnly(profile?.phone ?? ''),
    provinciaId: matchedLocalidad?.pro_id,
    localidadId: matchedLocalidad?.loc_id ?? 9999,
  };
}

export function validateProfileEditForm(values: ProfileEditFormValues) {
  const result = profileEditFormSchema.safeParse(values);

  if (result.success) {
    return {
      ok: true as const,
      values: result.data,
      errors: {},
    };
  }

  const errors: ProfileEditFieldErrors = {};
  for (const issue of result.error.issues) {
    const field = issue.path[0] as keyof ProfileEditFormValues | undefined;
    if (field && !errors[field]) errors[field] = issue.message;
  }

  return {
    ok: false as const,
    errors,
  };
}

export function buildProfileUpdateRequest(values: ProfileEditFormValues): ClienteProfileUpdateRequest {
  return clienteProfileUpdateRequestSchema.parse({
    usu_nombre: values.firstName.trim(),
    usu_apellido: values.lastName.trim(),
    usu_cel: digitsOnly(values.phone),
    usu_loc_id: values.localidadId,
  });
}

export function filterLocalidadesByProvincia(
  localidades: Localidad[],
  provinciaId: number | undefined
) {
  if (!provinciaId) return localidades;
  return localidades.filter((localidad) => localidad.pro_id === provinciaId);
}

export function findProvinciaForLocalidad(
  localidades: Localidad[],
  localidadId: number | undefined
): number | undefined {
  if (!localidadId) return undefined;
  return localidades.find((localidad) => localidad.loc_id === localidadId)?.pro_id;
}

export function formatProvinciaLabel(provincia: Provincia) {
  return `${provincia.pro_id} · ${provincia.pro_nom}`;
}

export function formatLocalidadLabel(localidad: Localidad) {
  return `${localidad.loc_id} · ${localidad.loc_nom}`;
}

function digitsOnly(value: string) {
  return value.replace(/\D/g, '');
}
