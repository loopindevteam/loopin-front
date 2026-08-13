import { z } from 'zod';

export const terminosDocumentoSchema = z.object({
    version: z.string().trim().min(1),
    url_documento: z.string().url(),
    fecha_publicacion: z.string(),
}).strict();

export const terminosActualResponseSchema = z.object({
    mensaje: z.string(),
    data: terminosDocumentoSchema,
}).strict();

export const terminosEstadoDataSchema = z.object({
    version_actual: z.string().trim().min(1),
    url_documento: z.string().url(),
    fecha_publicacion: z.string(),
    version_aceptada: z.string().nullable(),
    fecha_aceptacion: z.string().nullable(),
    vigente: z.boolean(),
    requiere_aceptacion: z.boolean(),
}).strict();

export const terminosEstadoResponseSchema = z.object({
    mensaje: z.string(),
    data: terminosEstadoDataSchema,
}).strict();

export const terminosAceptacionRequestSchema = z.object({
    tyc_version: z.string().trim().min(1),
}).strict();

export const terminosAceptacionResponseSchema = z.object({
    mensaje: z.string(),
    data: z.object({
        version_aceptada: z.string().trim().min(1),
        fecha_aceptacion: z.string(),
        vigente: z.boolean(),
    }).strict(),
}).strict();

export type TerminosDocumento = z.infer<typeof terminosDocumentoSchema>;
export type TerminosActualResponse = z.infer<typeof terminosActualResponseSchema>;
export type TerminosEstadoData = z.infer<typeof terminosEstadoDataSchema>;
export type TerminosEstadoResponse = z.infer<typeof terminosEstadoResponseSchema>;
export type TerminosAceptacionRequest = z.infer<typeof terminosAceptacionRequestSchema>;
export type TerminosAceptacionResponse = z.infer<typeof terminosAceptacionResponseSchema>;
