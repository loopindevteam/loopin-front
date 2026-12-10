// Reconciliación pendiente: docs/MOBILE_RECONCILIACION.md (A-01, D-01, D-05, D-10).
import { z } from 'zod';
import {
  managerRegistrationRequestSchema,
  type ManagerRegistrationRequest,
} from '@loopin/api-contracts';
import { generateUsernameFromName } from './generateUsername';

export const mobileEncargadoManagerFormSchema = z.object({
  firstName: z.string().trim().min(2, 'El nombre debe tener al menos 2 caracteres.'),
  lastName: z.string().trim().min(2, 'El apellido debe tener al menos 2 caracteres.'),
  dni: z.string().trim().min(7, 'Ingresá un DNI o CUIT válido.'),
  phone: z
    .string()
    .trim()
    .refine(
      (value) => value === '' || /^\d{8,15}$/.test(value),
      'El celular debe tener sólo números, entre 8 y 15 dígitos.'
    ),
  acceptedTerms: z.boolean().refine((value) => value === true, {
    message: 'Debés aceptar los Términos y Condiciones y la Política de Privacidad.',
  }),
});

export type MobileEncargadoManagerFormValues = z.infer<typeof mobileEncargadoManagerFormSchema>;

export type MobileEncargadoManagerFieldErrors = Partial<
  Record<keyof MobileEncargadoManagerFormValues, string>
>;

export const initialEncargadoManagerValues: MobileEncargadoManagerFormValues = {
  firstName: '',
  lastName: '',
  dni: '',
  phone: '',
  acceptedTerms: false,
};

export function validateEncargadoManagerForm(values: MobileEncargadoManagerFormValues) {
  const result = mobileEncargadoManagerFormSchema.safeParse(values);
  if (result.success) {
    return { ok: true as const, values: result.data, errors: {} };
  }

  const errors: MobileEncargadoManagerFieldErrors = {};
  for (const issue of result.error.issues) {
    const field = issue.path[0] as keyof MobileEncargadoManagerFormValues | undefined;
    if (field && !errors[field]) errors[field] = issue.message;
  }
  return { ok: false as const, errors };
}

export function buildManagerRegistrationRequest(
  values: MobileEncargadoManagerFormValues,
  tycVersion: string
): ManagerRegistrationRequest {
  return managerRegistrationRequestSchema.parse({
    usu_username: generateUsernameFromName(values.firstName, values.lastName),
    usu_cel: values.phone.trim(),
    usu_dni: values.dni.trim(),
    usu_loc_id: 9999,
    tyc_version: tycVersion.trim(),
  });
}
