import { NextRequest } from 'next/server';
import { rejectCrossSite } from '@/lib/server/auth/same-origin';

const APP = 'https://loopin.test';

function post(headers: Record<string, string>) {
    return new NextRequest(`${APP}/api/auth/session`, {
        method: 'POST',
        headers,
    });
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
