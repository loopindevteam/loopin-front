import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { defineConfig, devices } from '@playwright/test';

/** Puerto dedicado E2E — evita colisión con `next dev` u otros proyectos en :3000 */
const port = Number(process.env.PLAYWRIGHT_PORT ?? 3001);
const baseURL = process.env.PLAYWRIGHT_BASE_URL ?? `http://localhost:${port}`;

/** API simulada (e2e/mock-api.mjs). El build tiene que apuntar acá: `pnpm build:e2e`. */
const mockApiPort = Number(process.env.E2E_MOCK_API_PORT ?? 4010);
const mockApiUrl = `http://localhost:${mockApiPort}`;

/**
 * El navegador llama a la URL que quedó fija en el build. Si `.next` no es de
 * `pnpm build:e2e` (o lo es contra otro puerto), las llamadas del navegador irían a
 * otra API y los tests podrían pasar igual: mejor cortar acá con un mensaje claro.
 */
const builtApiUrlFile = path.join(__dirname, '.next', 'e2e-api-url');
const builtApiUrl = existsSync(builtApiUrlFile)
    ? readFileSync(builtApiUrlFile, 'utf8').trim()
    : null;
if (builtApiUrl !== mockApiUrl) {
    throw new Error(
        `El build de .next no apunta a la API simulada (esperado ${mockApiUrl}, ` +
            `encontrado ${builtApiUrl ?? 'sin marca de build:e2e'}). Corré \`pnpm build:e2e\`.`
    );
}

export default defineConfig({
    testDir: './e2e',
    fullyParallel: true,
    forbidOnly: !!process.env.CI,
    retries: process.env.CI ? 1 : 0,
    workers: process.env.CI ? 1 : 2,
    reporter: process.env.CI ? 'github' : 'list',
    use: {
        baseURL,
        trace: 'on-first-retry',
        /** Evita que el SW de next-pwa sirva shell cacheado sin pasar por proxy.ts */
        serviceWorkers: 'block',
    },
    projects: [
        {
            name: 'chromium',
            use: { ...devices['Desktop Chrome'] },
        },
    ],
    webServer: [
        {
            command: 'node e2e/mock-api.mjs',
            url: `${mockApiUrl}/__health`,
            reuseExistingServer: false,
            timeout: 30_000,
            /** Muestra los endpoints sin mock (`[mock-api] sin mock: ...`). */
            stdout: 'pipe',
            env: { ...process.env, E2E_MOCK_API_PORT: String(mockApiPort) },
        },
        {
            command: 'npm run start',
            url: baseURL,
            /** Siempre levantar el build de producción; no reutilizar `next dev` (proxy distinto / sin proxy). */
            reuseExistingServer: false,
            timeout: 120_000,
            env: {
                ...process.env,
                PORT: String(port),
                /** Llamadas del servidor de Next (route handlers): se leen en runtime. */
                API_BASE_URL: mockApiUrl,
            },
        },
    ],
});
