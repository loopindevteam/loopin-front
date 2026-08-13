import { test, expect } from '@playwright/test';
import { clearAuthCookies, setAuthCookies } from './helpers/auth';

test.describe.configure({ mode: 'serial' });

test.describe('Auth y roles (proxy)', () => {
    test.beforeEach(async ({ context }) => {
        await clearAuthCookies(context);
    });

    test('ruta protegida sin sesión redirige a login con from', async ({ page }) => {
        await page.goto('/home');

        await expect(page).toHaveURL(/\/login\?from=%2Fhome/);
    });

    test('token expirado redirige a login', async ({ page, context }) => {
        await setAuthCookies(context, 'cliente', { expired: true });
        await page.goto('/home');

        await expect(page).toHaveURL(/\/login\?from=%2Fhome/);
    });

    test('cliente autenticado accede a /home', async ({ page, context }) => {
        await setAuthCookies(context, 'cliente');
        await page.goto('/home');

        await expect(page).toHaveURL('/home');
    });

    test('cliente no accede a /res/dashboard', async ({ page, context }) => {
        await setAuthCookies(context, 'cliente');
        await page.goto('/res/dashboard');

        await expect(page).toHaveURL('/home');
    });

    test('encargado autenticado accede a /res/dashboard', async ({ page, context }) => {
        await setAuthCookies(context, 'encargado');
        await page.goto('/res/dashboard');

        await expect(page).toHaveURL('/res/dashboard');
    });

    test('encargado en /home redirige a dashboard', async ({ page, context }) => {
        await setAuthCookies(context, 'encargado');
        await page.goto('/home');

        await expect(page).toHaveURL('/res/dashboard');
    });

    test('sesión activa en /login redirige según rol cliente', async ({ page, context }) => {
        await setAuthCookies(context, 'cliente');
        await page.goto('/login');

        await expect(page).toHaveURL('/home');
    });

    test('sesión activa en /login redirige según rol encargado', async ({ page, context }) => {
        await setAuthCookies(context, 'encargado');
        await page.goto('/login');

        await expect(page).toHaveURL('/res/dashboard');
    });
});
