import { defineConfig, devices } from '@playwright/test';

/** Puerto dedicado E2E — evita colisión con `next dev` u otros proyectos en :3000 */
const port = Number(process.env.PLAYWRIGHT_PORT ?? 3001);
const baseURL = process.env.PLAYWRIGHT_BASE_URL ?? `http://localhost:${port}`;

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
    webServer: {
        command: 'npm run start',
        url: baseURL,
        /** Siempre levantar el build de producción; no reutilizar `next dev` (proxy distinto / sin proxy). */
        reuseExistingServer: false,
        timeout: 120_000,
        env: {
            ...process.env,
            PORT: String(port),
            NEXT_PUBLIC_API_BASE_URL:
                process.env.NEXT_PUBLIC_API_BASE_URL ?? 'https://api.example.com',
        },
    },
});
