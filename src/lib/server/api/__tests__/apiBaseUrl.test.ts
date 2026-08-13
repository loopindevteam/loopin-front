import { getServerApiBaseUrl } from '@/lib/server/api/apiBaseUrl';

describe('getServerApiBaseUrl', () => {
    const originalServer = process.env.API_BASE_URL;
    const originalPublic = process.env.NEXT_PUBLIC_API_BASE_URL;

    afterEach(() => {
        if (originalServer === undefined) delete process.env.API_BASE_URL;
        else process.env.API_BASE_URL = originalServer;
        if (originalPublic === undefined) delete process.env.NEXT_PUBLIC_API_BASE_URL;
        else process.env.NEXT_PUBLIC_API_BASE_URL = originalPublic;
    });

    it('prefers API_BASE_URL over NEXT_PUBLIC_API_BASE_URL', () => {
        process.env.API_BASE_URL = 'https://railway.example.com/';
        process.env.NEXT_PUBLIC_API_BASE_URL = 'https://api.loopin.com.ar';
        expect(getServerApiBaseUrl()).toBe('https://railway.example.com');
    });

    it('falls back to NEXT_PUBLIC_API_BASE_URL', () => {
        delete process.env.API_BASE_URL;
        process.env.NEXT_PUBLIC_API_BASE_URL = 'https://api.loopin.com.ar/';
        expect(getServerApiBaseUrl()).toBe('https://api.loopin.com.ar');
    });
});
