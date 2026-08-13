import { sessionSyncRequestSchema } from '@/lib/server/auth/session-contract';

describe('session sync contract', () => {
    it('accepts only a Firebase token', () => {
        expect(sessionSyncRequestSchema.parse({ token: 'firebase-token' })).toEqual({
            token: 'firebase-token',
        });
    });

    it('rejects role and profile supplied by the browser', () => {
        expect(() => sessionSyncRequestSchema.parse({
            token: 'firebase-token',
            role: 'admin',
            profile: { forged: true },
        })).toThrow();
    });
});

