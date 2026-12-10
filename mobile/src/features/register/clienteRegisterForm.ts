// Reconciliación pendiente: docs/MOBILE_RECONCILIACION.md (A-02, C-06, C-12, D-02, D-05, D-06, D-10).
import { getFirstPasswordError, isPasswordValid } from '@loopin/auth-core';
import { z } from 'zod';
import { clienteRegisterRequestSchema, type ClienteRegisterRequest } from '@loopin/api-contracts';

export const mobileClienteRegisterFormSchema = z.object({
  email: z.string().trim().email('Ingresá un email válido.'),
  password: z
    .string()
    .superRefine((value, ctx) => {
      if (!isPasswordValid(value)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: getFirstPasswordError(value) ?? 'La contraseña no cumple los requisitos.',
        });
      }
    }),
  confirmPassword: z.string().min(1, 'Confirmá la contraseña.'),
  firstName: z.string().trim().min(2, 'El nombre debe tener al menos 2 caracteres.'),
  lastName: z.string().trim().min(2, 'El apellido debe tener al menos 2 caracteres.'),
  dni: z.string()
    .trim()
    .regex(/^\d{7,8}$/, 'El DNI debe tener 7 u 8 dígitos.'),
  phone: z.string()
    .trim()
    .regex(/^\d{8,15}$/, 'El celular debe tener sólo números, entre 8 y 15 dígitos.'),
  birthDate: z.string()
    .trim()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Usá formato AAAA-MM-DD.'),
  provinciaId: z.number().int().positive().optional(),
  localidadId: z.number().int().positive('Elegí una localidad.'),
}).refine((data) => data.password === data.confirmPassword, {
  message: 'Las contraseñas no coinciden.',
  path: ['confirmPassword'],
});

/** Solo datos de perfil (step 2 / onboarding). No exige password. */
export const mobileClienteRegisterProfileSchema = z.object({
  firstName: z.string().trim().min(2, 'El nombre debe tener al menos 2 caracteres.'),
  lastName: z.string().trim().min(2, 'El apellido debe tener al menos 2 caracteres.'),
  dni: z.string()
    .trim()
    .regex(/^\d{7,8}$/, 'El DNI debe tener 7 u 8 dígitos.'),
  phone: z.string()
    .trim()
    .regex(/^\d{8,15}$/, 'El celular debe tener sólo números, entre 8 y 15 dígitos.'),
  birthDate: z.string()
    .trim()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Usá el formato DD/MM/AAAA.'),
  provinciaId: z.number().int().positive().optional(),
  localidadId: z.number().int().positive('Elegí una localidad.'),
});

export type MobileClienteRegisterFormValues = z.infer<typeof mobileClienteRegisterFormSchema>;

export type MobileClienteRegisterFieldErrors = Partial<
  Record<keyof MobileClienteRegisterFormValues, string>
>;

export const initialClienteRegisterValues: MobileClienteRegisterFormValues = {
  email: '',
  password: '',
  confirmPassword: '',
  firstName: '',
  lastName: '',
  dni: '',
  phone: '',
  birthDate: '',
  provinciaId: undefined,
  localidadId: 0,
};

export function validateClienteRegisterForm(values: MobileClienteRegisterFormValues) {
  const result = mobileClienteRegisterFormSchema.safeParse(values);

  if (result.success) {
    return {
      ok: true as const,
      values: result.data,
      errors: {},
    };
  }

  const errors: MobileClienteRegisterFieldErrors = {};
  for (const issue of result.error.issues) {
    const field = issue.path[0] as keyof MobileClienteRegisterFormValues | undefined;
    if (field && !errors[field]) {
      errors[field] = issue.message;
    }
  }

  return {
    ok: false as const,
    errors,
  };
}

export function validateClienteRegisterProfile(values: MobileClienteRegisterFormValues) {
  const result = mobileClienteRegisterProfileSchema.safeParse({
    firstName: values.firstName,
    lastName: values.lastName,
    dni: values.dni,
    phone: values.phone,
    birthDate: values.birthDate,
    provinciaId: values.provinciaId,
    localidadId: values.localidadId,
  });

  if (result.success) {
    return {
      ok: true as const,
      values: result.data,
      errors: {},
    };
  }

  const errors: MobileClienteRegisterFieldErrors = {};
  for (const issue of result.error.issues) {
    const field = issue.path[0] as keyof MobileClienteRegisterFormValues | undefined;
    if (field && !errors[field]) {
      errors[field] = issue.message;
    }
  }

  return {
    ok: false as const,
    errors,
  };
}

export function buildClienteRegisterRequest(
  values: MobileClienteRegisterFormValues,
  tycVersion: string
): ClienteRegisterRequest {
  const username = `${values.firstName}${values.lastName}`
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\s+/g, '')
    .toLowerCase();

  return clienteRegisterRequestSchema.parse({
    usuario: {
      usu_username: username,
      usu_cel: values.phone.trim(),
      usu_dni: values.dni.trim(),
      usu_loc_id: values.localidadId,
      tyc_version: tycVersion.trim(),
    },
    cliente: {
      cli_nom: values.firstName.trim(),
      cli_ape: values.lastName.trim(),
      cli_fecha_nac: values.birthDate.trim(),
    },
  });
}

export function mapFirebaseRegisterError(error: unknown): string {
  const code =
    typeof error === 'object' && error !== null && 'code' in error
      ? String(error.code)
      : null;

  switch (code) {
    case 'auth/email-already-in-use':
      return 'Este email ya está registrado. Iniciá sesión para continuar el registro.';
    case 'auth/weak-password':
      return 'La contraseña es muy débil.';
    case 'auth/invalid-email':
      return 'El formato del email no es válido.';
    case 'auth/network-request-failed':
      return 'No pudimos conectar con Firebase. Revisá tu internet.';
    case 'auth/operation-not-allowed':
      return 'El registro con email y contraseña no está habilitado.';
    case 'auth/too-many-requests':
      return 'Demasiados intentos. Probá más tarde.';
    default:
      return error instanceof Error ? error.message : 'No se pudo crear la cuenta.';
  }
}
