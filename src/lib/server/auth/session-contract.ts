import { z } from 'zod';

export const sessionSyncRequestSchema = z.object({
    token: z.string().min(1),
    // Marca de registro: solo achica qué roles se prueban; cada rol lo valida el back.
    registerTrack: z.enum(['cliente', 'encargado']).optional(),
}).strict();

export type SessionSyncRequest = z.infer<typeof sessionSyncRequestSchema>;
