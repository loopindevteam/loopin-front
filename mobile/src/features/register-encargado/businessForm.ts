// Reconciliación pendiente: docs/MOBILE_RECONCILIACION.md (A-01, D-05, D-10).
import { z } from 'zod';
import {
  businessGenerationRequestSchema,
  type BusinessGenerationRequest,
} from '@loopin/api-contracts';
import type { EncargadoProfileDraft } from './encargadoProfileStorage';

export const mobileEncargadoBusinessFormSchema = z
  .object({
    businessName: z.string().trim().min(1, 'Ingresá el nombre del negocio.'),
    branchName: z.string().trim().min(1, 'Ingresá el nombre de la sucursal.'),
    address: z.string().trim().min(1, 'Ingresá la dirección.'),
    phone: z
      .string()
      .trim()
      .regex(/^\d{8,15}$/, 'El celular debe tener sólo números, entre 8 y 15 dígitos.'),
    rubroId: z.number().int().positive('Elegí un rubro.'),
    provinciaId: z.number().int().positive().optional(),
    localidadId: z.number().int().positive('Elegí una localidad.'),
    lat: z.number().finite().nullable().optional(),
    lng: z.number().finite().nullable().optional(),
  })
  .superRefine((data, ctx) => {
    const hasLat = typeof data.lat === 'number';
    const hasLng = typeof data.lng === 'number';
    if (hasLat !== hasLng) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Latitud y longitud deben ir juntas. Usá “Ubicar en mapa”.',
        path: ['address'],
      });
    }
  });

export type MobileEncargadoBusinessFormValues = z.infer<typeof mobileEncargadoBusinessFormSchema>;

export type MobileEncargadoBusinessFieldErrors = Partial<
  Record<keyof MobileEncargadoBusinessFormValues, string>
>;

export const initialEncargadoBusinessValues: MobileEncargadoBusinessFormValues = {
  businessName: '',
  branchName: '',
  address: '',
  phone: '',
  rubroId: 0,
  provinciaId: undefined,
  localidadId: 0,
  lat: null,
  lng: null,
};

export function validateEncargadoBusinessForm(values: MobileEncargadoBusinessFormValues) {
  const result = mobileEncargadoBusinessFormSchema.safeParse(values);
  if (result.success) {
    return { ok: true as const, values: result.data, errors: {} };
  }

  const errors: MobileEncargadoBusinessFieldErrors = {};
  for (const issue of result.error.issues) {
    const field = issue.path[0] as keyof MobileEncargadoBusinessFormValues | undefined;
    if (field && !errors[field]) errors[field] = issue.message;
  }
  return { ok: false as const, errors };
}

export function buildBusinessGenerationRequest(
  values: MobileEncargadoBusinessFormValues,
  profile: EncargadoProfileDraft
): BusinessGenerationRequest {
  const hasCoords = typeof values.lat === 'number' && typeof values.lng === 'number';

  return businessGenerationRequestSchema.parse({
    negocio: { neg_nom: values.businessName.trim() },
    sucursal: {
      suc_nom: values.branchName.trim(),
      suc_dir: values.address.trim(),
      suc_cel: values.phone.trim(),
      rub_id: values.rubroId,
      loc_id: values.localidadId,
      ...(hasCoords ? { suc_lat: values.lat!, suc_lng: values.lng! } : {}),
    },
    encargado: {
      es_nom: profile.es_nom,
      es_ape: profile.es_ape,
    },
  });
}
