export type InAppProvider = 'Instagram' | 'TikTok' | 'Facebook' | 'WhatsApp';

export const IN_APP_PROVIDERS = [
    { pattern: /Instagram/i, name: 'Instagram' as const },
    { pattern: /FBAN|FBAV|FB_IAB/i, name: 'Facebook' as const },
    { pattern: /musical_ly|BytedanceWebview|TikTok/i, name: 'TikTok' as const },
    { pattern: /WhatsApp/i, name: 'WhatsApp' as const },
] as const;

export function getInAppProvider(userAgent: string): InAppProvider | null {
    const match = IN_APP_PROVIDERS.find((provider) =>
        provider.pattern.test(userAgent)
    );
    return match?.name ?? null;
}

export function isInAppBrowser(userAgent: string): boolean {
    return getInAppProvider(userAgent) !== null;
}

export function isInAppProvider(value: string | undefined): value is InAppProvider {
    if (!value) return false;
    return IN_APP_PROVIDERS.some((provider) => provider.name === value);
}
