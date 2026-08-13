import { z } from 'zod';

export const sessionSyncRequestSchema = z.object({
    token: z.string().min(1),
}).strict();

export type SessionSyncRequest = z.infer<typeof sessionSyncRequestSchema>;

