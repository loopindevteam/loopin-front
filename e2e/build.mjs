/**
 * Build de producción para los E2E: el front queda apuntando a la API simulada
 * (e2e/mock-api.mjs). NEXT_PUBLIC_API_BASE_URL se fija en el build, así que sin esto
 * el navegador llamaría a la API real del .env.local.
 *
 * - Completa las NEXT_PUBLIC_FIREBASE_* con placeholders si no vienen: sin apiKey,
 *   `getAuth` tira `auth/invalid-api-key` al cargar. Next no pisa lo que ya está en
 *   process.env, así que esto también reemplaza un Firebase real del .env.local: para
 *   E2E es lo que queremos (no se toca Firebase real).
 * - Si el build sale bien, escribe `.next/e2e-api-url`. playwright.config.ts lo
 *   compara con la URL del mock y aborta si el `.next` es de otro build.
 *
 * Uso: `pnpm build:e2e` y después `pnpm test:e2e`.
 */
import { spawnSync } from 'node:child_process';
import { writeFileSync } from 'node:fs';

const port = process.env.E2E_MOCK_API_PORT ?? '4010';
const mockApiUrl = `http://localhost:${port}`;

const env = {
    ...process.env,
    NEXT_PUBLIC_API_BASE_URL: mockApiUrl,
    API_BASE_URL: mockApiUrl,
};
// Los mismos placeholders que usa .github/workflows/ci.yml.
env.NEXT_PUBLIC_FIREBASE_API_KEY ??= 'ci-placeholder-key';
env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN ??= 'ci-placeholder.firebaseapp.com';
env.NEXT_PUBLIC_FIREBASE_PROJECT_ID ??= 'ci-placeholder';
env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET ??= 'ci-placeholder.appspot.com';
env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID ??= '000000000000';
env.NEXT_PUBLIC_FIREBASE_APP_ID ??= '1:000000000000:web:0000000000000000';

// Comando como string con shell: evita DEP0190 (args + shell) en todas las plataformas.
const result = spawnSync('pnpm run build', { stdio: 'inherit', shell: true, env });

if (result.error) {
    console.error(result.error);
}
if (result.status === 0) {
    // `next build` limpia .next al empezar: un build normal borra esta marca.
    writeFileSync(new URL('../.next/e2e-api-url', import.meta.url), mockApiUrl);
}

process.exit(result.status ?? 1);
