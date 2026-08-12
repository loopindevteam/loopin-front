import { formatDate } from '@/utils/utils';

const INVALID_IMAGE_URLS = new Set(['URL', 'url', 'NULL', 'null', '', '#', 'undefined', 'placeholder']);

export function isValidImageSrc(src: string | null | undefined): boolean {
    if (!src || typeof src !== 'string') return false;
    const trimmed = src.trim();
    return (
        trimmed.startsWith('/') ||
        trimmed.startsWith('http://') ||
        trimmed.startsWith('https://') ||
        trimmed.startsWith('blob:') ||
        trimmed.startsWith('data:')
    );
}

export function isValidImageUrl(url: string): boolean {
    if (!url || typeof url !== 'string') return false;
    const trimmed = url.trim();
    if (INVALID_IMAGE_URLS.has(trimmed)) return false;
    return isValidImageSrc(trimmed);
}

export function getImageSiglas(text: string, fallback = 'IMG', maxLength = 3): string {
    if (!text) return fallback;

    return text
        .trim()
        .split(/\s+/)
        .filter((word) => word.length > 0)
        .map((word) => word.charAt(0).toUpperCase())
        .join('')
        .slice(0, maxLength);
}

export function validateLogoFile(file: File): string | null {
    if (file.type !== 'image/png') {
        return 'Solo se permiten archivos PNG';
    }

    if (file.size > 2 * 1024 * 1024) {
        return 'El archivo debe ser menor a 2MB';
    }

    return null;
}

export function formatPromoDate(fechaISO: string): string {
    return new Date(fechaISO).toLocaleDateString('es-AR', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
    });
}

export function formatPromoDateLong(fechaISO: string): string {
    const raw = new Date(fechaISO).toLocaleDateString('es-AR', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        year: 'numeric',
    });

    return raw.replace(',', '').replace(/\sde (\d{4})$/, ' del $1');
}

export function formatProfileDate(fecha: string | null): string {
    if (!fecha) return '';
    // Delega en el formatter centralizado (utils.ts) en vez de toLocaleDateString sin
    // opciones — ese último depende del formato "default" del engine para es-AR, que no
    // está tan garantizado como pasar explícitamente day/month/year.
    return formatDate(fecha);
}

export function getEncargadoActiveItemFromPath(path: string): string {
    if (path === '/res' || path === '/res/dashboard') return 'dashboard';
    if (path.startsWith('/res/ventas')) return 'ventas';
    if (path.startsWith('/res/codigos')) return 'codigos';
    if (path.startsWith('/res/canjes')) return 'canjes';
    if (path.startsWith('/res/productos')) return 'productos';
    if (path.startsWith('/res/clientes')) return 'clientes';
    if (path.startsWith('/res/plan') || path.startsWith('/pagos')) return 'plan';
    if (path.startsWith('/res/equipo')) return 'equipo';
    if (path.startsWith('/res/config')) return 'config';
    if (path.startsWith('/res/reportes')) return 'reportes';
    if (path.startsWith('/res/configuracion')) return 'configuracion';
    return 'dashboard';
}

export function getCanjeTipoVistaLabel(
    tipo: string,
    options: ReadonlyArray<{ value: string; label: string }>
): string {
    const option = options.find((opt) => opt.value === tipo);
    return option ? option.label : tipo;
}

function benefitPrefixForNom(desc: string): string {
    return desc.replace(/x/g, 'X');
}

/** Normaliza nombre de producto al fragmento ASCII del `cod_prom_nom`. */
export function normalizeProductNameForCodNom(raw: string): string {
    const stripped = raw
        .normalize('NFD')
        .replace(/\p{M}/gu, '')
        .replace(/\s+/g, '')
        .toUpperCase();
    const alnum = stripped.replace(/[^A-Z0-9]/g, '');
    return alnum || 'PRODUCTO';
}

/** Nombre canónico guardado en BD / código público: `3X2-HAMBURGUESADOBLE`. */
export function buildCodPromNom(desc: string, productName: string): string {
    return `${benefitPrefixForNom(desc)}-${normalizeProductNameForCodNom(productName)}`;
}

/**
 * Nombre legible del producto vinculado a una promo.
 * Preferí match contra catálogo (`pro_nom` / foto); si no hay, el slug del nom.
 */
export function resolvePromoProductDisplayName(input: {
    cod_prom_nom?: string | null;
    cod_prom_desc?: string | null;
    pro_url_foto?: string | null;
    productos?: ReadonlyArray<{ pro_nom: string; pro_url_foto?: string | null }>;
}): string {
    const productos = input.productos ?? [];
    const foto = (input.pro_url_foto ?? '').trim();
    if (foto) {
        const byFoto = productos.find((p) => (p.pro_url_foto ?? '').trim() === foto);
        if (byFoto?.pro_nom?.trim()) return byFoto.pro_nom.trim();
    }

    const nom = (input.cod_prom_nom ?? '').trim();
    const desc = (input.cod_prom_desc ?? '').trim();
    let slug = '';
    const dash = nom.indexOf('-');
    if (dash > 0) {
        slug = nom.slice(dash + 1).trim();
    } else if (desc) {
        const prefix = benefitPrefixForNom(desc);
        if (nom.toUpperCase().startsWith(prefix.toUpperCase())) {
            slug = nom.slice(prefix.length).replace(/^[-_\s]+/, '');
        }
    }
    if (!slug) slug = nom;

    const slugNorm = normalizeProductNameForCodNom(slug);
    const match = productos.find(
        (p) => normalizeProductNameForCodNom(p.pro_nom) === slugNorm
    );
    return match?.pro_nom?.trim() || slug;
}

export type PromoTicketLabels = {
    /** Beneficio grande (ej. "3x2", "20%"). */
    headline: string;
    /** Nombre de producto debajo, si se puede inferir. */
    subtitle: string | null;
};

/**
 * Separa beneficio vs nombre solo en formato nuevo `BENEFICIO-PRODUCTO`.
 * Cupones legacy (sin `-` en el nom) se muestran con título completo.
 */
export function resolvePromoTicketLabels(input: {
    cod_prom_nom: string;
    cod_prom_desc?: string | null;
}): PromoTicketLabels {
    const nom = input.cod_prom_nom.trim();
    const desc = input.cod_prom_desc?.trim() ?? '';
    const dash = nom.indexOf('-');
    const afterDash = dash >= 0 ? nom.slice(dash + 1).trim() : '';
    const beforeDash = dash > 0 ? nom.slice(0, dash).trim() : '';

    if (beforeDash && afterDash) {
        return {
            headline: desc || beforeDash,
            subtitle: afterDash,
        };
    }

    return { headline: nom || desc, subtitle: null };
}

export function isFormSubmitData<T extends { data: unknown }>(
    data: FormData | T
): data is T {
    return 'data' in data && typeof data === 'object' && data !== null;
}

export function openGoogleForm(): void {
    window.open('https://forms.gle/e3tUiDnJpNUAM1777', '_blank');
}
