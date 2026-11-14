/**
 * login() y completeOnboarding() navegan al destino por su cuenta. Esta marca
 * evita que el guard de la página (useLoginRedirect, useOnboardingHooks)
 * repita la navegación: dos seguidas renderizan la página destino dos veces
 * (y repiten sus pedidos).
 */
let pending = false;

export function markPostLoginNavigation(): void {
    pending = true;
}

export function clearPostLoginNavigation(): void {
    pending = false;
}

export function isPostLoginNavigationPending(): boolean {
    return pending;
}
