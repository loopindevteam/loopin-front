/**
 * API simulada para los E2E. Responde con las respuestas fijas de
 * `mock-api-fixtures.json` (`"METHOD /path"` → body), tanto al navegador como al
 * servidor de Next (`/api/auth/session` valida el encargado contra la API).
 *
 * - Lo levanta Playwright (`webServer` en playwright.config.ts).
 * - El front tiene que estar compilado apuntando acá: `pnpm build:e2e`
 *   (NEXT_PUBLIC_API_BASE_URL se fija en el build).
 * - Un endpoint sin respuesta devuelve 404 y queda una vez en el log como
 *   `[mock-api] sin mock: METHOD /path`. El `detail` del 404 es genérico a propósito:
 *   si incluyera el path, un 404 de `/historial_canjes/encargado` dispararía
 *   `isEncargadoDashboardNotReadyError` y el test fallaría con una causa engañosa.
 * - `src/api/__tests__/e2e-mock-contracts.test.ts` valida cada respuesta contra el
 *   schema del código que la lee. Ruta nueva: agregala al JSON y a ese test.
 * - `GET /usuarios/validate_encargado` responde `true` para cualquier token (el de
 *   cliente y el de encargado son iguales): un test que resuelva el rol por la API
 *   saldría como encargado.
 *
 * Sin dependencias: corre con `node e2e/mock-api.mjs`.
 */
import { readFileSync } from 'node:fs';
import { createServer } from 'node:http';

const PORT = Number(process.env.E2E_MOCK_API_PORT ?? 4010);

const FIXTURES = JSON.parse(
    readFileSync(new URL('./mock-api-fixtures.json', import.meta.url), 'utf8')
);

function send(req, res, status, body) {
    const origin = req.headers.origin;
    res.writeHead(status, {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': origin ?? '*',
        'Access-Control-Allow-Credentials': 'true',
        'Access-Control-Allow-Headers': req.headers['access-control-request-headers'] ?? '*',
        'Access-Control-Allow-Methods': 'GET, POST, PUT, PATCH, DELETE, OPTIONS',
        Vary: 'Origin',
    });
    res.end(body === undefined ? '' : JSON.stringify(body));
}

/** Cada endpoint sin mock se loguea una sola vez. */
const unhandled = new Set();

const server = createServer((req, res) => {
    if (req.method === 'OPTIONS') {
        send(req, res, 204);
        return;
    }

    const path = new URL(req.url ?? '/', `http://localhost:${PORT}`).pathname.replace(/\/$/, '') || '/';
    const key = `${req.method} ${path}`;

    if (key === 'GET /__health') {
        send(req, res, 200, { ok: true });
        return;
    }
    if (Object.hasOwn(FIXTURES, key)) {
        send(req, res, 200, FIXTURES[key]);
        return;
    }

    if (!unhandled.has(key)) {
        unhandled.add(key);
        console.log(`[mock-api] sin mock: ${key}`);
    }
    send(req, res, 404, { detail: 'Sin mock E2E' });
});

server.listen(PORT, () => {
    console.log(`[mock-api] escuchando en http://localhost:${PORT}`);
});
