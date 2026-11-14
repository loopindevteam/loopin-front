import { sessionSyncRequestSchema } from '@/lib/server/auth/session-contract';

describe('session sync contract', () => {
    it('accepts only a Firebase token', () => {
        expect(sessionSyncRequestSchema.parse({ token: 'firebase-token' })).toEqual({
            token: 'firebase-token',
        });
    });

    it('accepts the register track as an optional hint', () => {
        expect(sessionSyncRequestSchema.parse({
            token: 'firebase-token',
            registerTrack: 'encargado',
        })).toEqual({ token: 'firebase-token', registerTrack: 'encargado' });
    });

    it('rejects an unknown register track', () => {
        expect(() => sessionSyncRequestSchema.parse({
            token: 'firebase-token',
            registerTrack: 'admin',
        })).toThrow();
    });

    it('rejects role and profile supplied by the browser', () => {
        expect(() => sessionSyncRequestSchema.parse({
            token: 'firebase-token',
            role: 'admin',
            profile: { forged: true },
        })).toThrow();
    });
});

