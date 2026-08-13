export type ConfigTab = 'negocio' | 'perfil' | 'planes';

const VALID_TABS = new Set<ConfigTab>(['negocio', 'perfil', 'planes']);

export function parseConfigTabParam(raw?: string | null): ConfigTab {
    if (raw && VALID_TABS.has(raw as ConfigTab)) {
        return raw as ConfigTab;
    }
    return 'negocio';
}
