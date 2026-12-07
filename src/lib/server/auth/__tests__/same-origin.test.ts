import type { NextRequest } from 'next/server';
import { rejectCrossSite } from '@/lib/server/auth/same-origin';

// La suite corre en jsdom, donde NextRequest y NextResponse no se pueden
// construir: se usa un request mínimo y un NextResponse que solo guarda el status.
jest.mock('next/server', () => ({
    NextResponse: {
        json: (body: unknown, init?: { status?: number }) => ({
            status: init?.status ?? 200,
            json: async () => body,
        }),
    },
}));

const APP = 'https://loopin.test';

function post(headers: Record<string, string>) {
    return {
        headers: { get: (name: string) => headers[name.toLowerCase()] ?? null },
        nextUrl: { origin: APP },
    } as unknown as NextRequest;
}

describe('rejectCrossSite', () => {
    it('allows the app fetch (Sec-Fetch-Site: same-origin)', () => {
        expect(rejectCrossSite(post({ 'sec-fetch-site': 'same-origin' }))).toBeNull();
    });

    it('rejects a cross-site form', () => {
        const response = rejectCrossSite(post({ 'sec-fetch-site': 'cross-site' }));
        expect(response?.status).toBe(403);
    });

    it('rejects same-site requests from another host', () => {
        const response = rejectCrossSite(post({ 'sec-fetch-site': 'same-site' }));
        expect(response?.status).toBe(403);
    });

    it('allows a matching Origin when Sec-Fetch-Site is absent', () => {
        expect(rejectCrossSite(post({ origin: APP }))).toBeNull();
    });

    it('rejects a foreign Origin', () => {
        const response = rejectCrossSite(post({ origin: 'https://evil.test' }));
        expect(response?.status).toBe(403);
    });

    it('rejects a request with neither header', () => {
        const response = rejectCrossSite(post({}));
        expect(response?.status).toBe(403);
    });
});
