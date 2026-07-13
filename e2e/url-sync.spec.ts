import { test, expect } from '@playwright/test';
import { setAuthCookies } from './helpers/auth';

test.describe('URL sync (cliente)', () => {
    test.beforeEach(async ({ context }) => {
        await context.clearCookies();
        await setAuthCookies(context, 'cliente');
    });

    test('/explorar mantiene search y nameOrder tras reload', async ({ page }) => {
        await page.goto('/explorar?search=pizza&nameOrder=asc');

        await expect(page).toHaveURL(/search=pizza/);
        await expect(page).toHaveURL(/nameOrder=asc/);

        await page.reload();

        await expect(page).toHaveURL(/search=pizza/);
        await expect(page).toHaveURL(/nameOrder=asc/);
    });

    test('/home mantiene search y categoria tras reload', async ({ page }) => {
        await page.goto('/home?search=burger&categoria=2');

        await expect(page).toHaveURL(/search=burger/);
        await expect(page).toHaveURL(/categoria=2/);

        await page.reload();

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
        await page.goto('/res/productos?page=2&search=foo');

        await expect(page).toHaveURL(/page=2/);
        await expect(page).toHaveURL(/search=foo/);

        await page.reload();

        await expect(page).toHaveURL(/page=2/);
        await expect(page).toHaveURL(/search=foo/);
    });

    test('/res/canjes mantiene vista en URL', async ({ page }) => {
        await page.goto('/res/canjes?vista=promocion');

        await expect(page).toHaveURL(/vista=promocion/);

        await page.reload();

        await expect(page).toHaveURL(/vista=promocion/);
    });
});
