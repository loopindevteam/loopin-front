import { test, expect } from '@playwright/test';
import { clearAuthCookies, setAuthCookies } from './helpers/auth';

test.describe.configure({ mode: 'serial' });

/**
 * `page.goto` resuelve con la página final, después del redirect del proxy: el status
 * 200 confirma que esa página cargó y no cayó en un 500 con la misma URL.
 */
test.describe('Auth y roles (proxy)', () => {
    test.beforeEach(async ({ context }) => {
        await clearAuthCookies(context);
    });

    test('ruta protegida sin sesión redirige a login con from', async ({ page }) => {
        const response = await page.goto('/home');

        await expect(page).toHaveURL(/\/login\?from=%2Fhome/);
        expect(response?.status()).toBe(200);
    });

    test('token expirado redirige a login', async ({ page, context }) => {
        await setAuthCookies(context, 'cliente', { expired: true });
        const response = await page.goto('/home');

        await expect(page).toHaveURL(/\/login\?from=%2Fhome/);
        expect(response?.status()).toBe(200);
    });

    test('cliente autenticado accede a /home', async ({ page, context }) => {
        await setAuthCookies(context, 'cliente');
        const response = await page.goto('/home');

        await expect(page).toHaveURL('/home');
        expect(response?.status()).toBe(200);
    });

    test('cliente no accede a /res/dashboard', async ({ page, context }) => {
        await setAuthCookies(context, 'cliente');
        const response = await page.goto('/res/dashboard');

        await expect(page).toHaveURL('/home');
        expect(response?.status()).toBe(200);
    });

    test('encargado autenticado accede a /res/dashboard', async ({ page, context }) => {
        await setAuthCookies(context, 'encargado');
        const response = await page.goto('/res/dashboard');

        await expect(page).toHaveURL('/res/dashboard');
        expect(response?.status()).toBe(200);
    });

    test('encargado en /home redirige a dashboard', async ({ page, context }) => {
        await setAuthCookies(context, 'encargado');
        const response = await page.goto('/home');

        await expect(page).toHaveURL('/res/dashboard');
        expect(response?.status()).toBe(200);
    });

    test('sesión activa en /login redirige según rol cliente', async ({ page, context }) => {
        await setAuthCookies(context, 'cliente');
        const response = await page.goto('/login');

        await expect(page).toHaveURL('/home');
        expect(response?.status()).toBe(200);
    });

    test('sesión activa en /login redirige según rol encargado', async ({ page, context }) => {
        await setAuthCookies(context, 'encargado');
        const response = await page.goto('/login');

        await expect(page).toHaveURL('/res/dashboard');
        expect(response?.status()).toBe(200);
    });
});
