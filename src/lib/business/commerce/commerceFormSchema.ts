import { z } from 'zod';
import { LOOPIN_BRAND_COLOR, parseBrandHex } from '@/lib/business/brand';
import { LIMITS, maxLengthMessage } from '@/lib/validation/limits';
import { phoneField } from '@/lib/validation/phone';

const brandColorSchema = z
    .string()
    .trim()
    .transform((value) => parseBrandHex(value) ?? LOOPIN_BRAND_COLOR)
    .refine((value) => /^#[0-9A-F]{6}$/.test(value), 'Ingresá un color válido');

const optionalCoord = z
    .number()
    .finite()
    .nullable()
    .optional();

export const commerceFormSchema = z
    .object({
        suc_nom: z
            .string()
            .trim()
            .min(1, 'Ingresá el nombre del comercio')
            .max(LIMITS.branchName, maxLengthMessage('El nombre', LIMITS.branchName)),
        suc_dir: z
            .string()
            .trim()
            .min(1, 'Ingresá la dirección')
            .max(LIMITS.branchAddress, maxLengthMessage('La dirección', LIMITS.branchAddress)),
        suc_cel: phoneField({ required: true, requiredMessage: 'Ingresá un celular de contacto' }),
        rub_id: z.number().int().positive('Seleccioná un rubro'),
        loc_id: z.number().int().positive('Seleccioná una localidad'),
        suc_relacion_puntos: z.coerce
            .number()
            .positive('La relación de puntos debe ser mayor a 0')
            .max(
                LIMITS.pointsRatioMax,
                `La relación de puntos puede ser hasta ${LIMITS.pointsRatioMax.toLocaleString('es-AR')}`
            ),
        /** Ready for backend `SucursalUpdate.suc_color`. */
        suc_color: brandColorSchema,
        suc_lat: optionalCoord,
        suc_lng: optionalCoord,
    })
    .superRefine((data, ctx) => {
        const hasLat = typeof data.suc_lat === 'number';
        const hasLng = typeof data.suc_lng === 'number';
        if (hasLat !== hasLng) {
            ctx.addIssue({
                code: z.ZodIssueCode.custom,
                path: ['suc_lat'],
                message: 'Latitud y longitud deben ir juntas.',
            });
        }
        if (hasLat && (data.suc_lat! < -90 || data.suc_lat! > 90)) {
            ctx.addIssue({
                code: z.ZodIssueCode.custom,
                path: ['suc_lat'],
                message: 'Latitud inválida.',
            });
        }
        if (hasLng && (data.suc_lng! < -180 || data.suc_lng! > 180)) {
            ctx.addIssue({
                code: z.ZodIssueCode.custom,
                path: ['suc_lng'],
                message: 'Longitud inválida.',
            });
        }
        if ((hasLat || hasLng) && !data.suc_dir.trim()) {
            ctx.addIssue({
                code: z.ZodIssueCode.custom,
                path: ['suc_dir'],
                message: 'La dirección del pin no puede estar vacía.',
            });
        }
    });

export type CommerceFormValues = z.infer<typeof commerceFormSchema>;
export type CommerceFormInput = z.input<typeof commerceFormSchema>;
