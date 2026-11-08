import { test, expect } from '@playwright/test';
import { setAuthCookies } from './helpers/auth';

/**
 * Cada test espera la respuesta del `POST /api/auth/logout` que dispara el cliente sin
 * usuario de Firebase antes de recargar: fuerza el peor caso (ver `setAuthCookies`).
 * Tiene que ser la respuesta y no el request: si el reload sale antes, cancela el
 * fetch y la cookie nunca se borra. Sin el stub de ese helper, el reload terminaría
 * en /login.
 */

test.describe('URL sync (cliente)', () => {
    test.beforeEach(async ({ context }) => {
        await context.clearCookies();
        await setAuthCookies(context, 'cliente');
    });

    test('/explorar mantiene search y nameOrder tras reload', async ({ page }) => {
        const logout = page.waitForResponse('**/api/auth/logout');
        const response = await page.goto('/explorar?search=pizza&nameOrder=asc');
        expect(response?.status()).toBe(200);

        await expect(page).toHaveURL(/search=pizza/);
        await expect(page).toHaveURL(/nameOrder=asc/);

        await logout;
        const reloaded = await page.reload();
        expect(reloaded?.status()).toBe(200);

        await expect(page).toHaveURL(/search=pizza/);
        await expect(page).toHaveURL(/nameOrder=asc/);
    });

    test('/home mantiene search y categoria tras reload', async ({ page }) => {
        const logout = page.waitForResponse('**/api/auth/logout');
        const response = await page.goto('/home?search=burger&categoria=2');
        expect(response?.status()).toBe(200);

        await expect(page).toHaveURL(/search=burger/);
        await expect(page).toHaveURL(/categoria=2/);

        await logout;
        const reloaded = await page.reload();
        expect(reloaded?.status()).toBe(200);

        await expect(page).toHaveURL(/search=burger/);
        await expect(page).toHaveURL(/categoria=2/);
    });
});

test.describe('URL sync (encargado)', () => {
    test.beforeEach(async ({ context }) => {
        await context.clearCookies();
        await setAuthCookies(context, 'encargado');
    });

    test('/res/productos mantiene page y search tras reload', async ({ page }) => {
        const logout = page.waitForResponse('**/api/auth/logout');
        const response = await page.goto('/res/productos?page=2&search=foo');
        expect(response?.status()).toBe(200);

        await expect(page).toHaveURL(/page=2/);
        await expect(page).toHaveURL(/search=foo/);

        await logout;
        const reloaded = await page.reload();
        expect(reloaded?.status()).toBe(200);

        await expect(page).toHaveURL(/page=2/);
        await expect(page).toHaveURL(/search=foo/);
    });

    test('/res/canjes mantiene vista en URL', async ({ page }) => {
        const logout = page.waitForResponse('**/api/auth/logout');
        const response = await page.goto('/res/canjes?vista=promocion');
        expect(response?.status()).toBe(200);

        await expect(page).toHaveURL(/vista=promocion/);

        await logout;
        const reloaded = await page.reload();
        expect(reloaded?.status()).toBe(200);

        await expect(page).toHaveURL(/vista=promocion/);
    });
});
