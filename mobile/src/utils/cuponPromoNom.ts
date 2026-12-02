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

/** Nombre canónico guardado en BD: `3X2-HAMBURGUESADOBLE`. */
export function buildCodPromNom(desc: string, productName: string): string {
  return `${benefitPrefixForNom(desc)}-${normalizeProductNameForCodNom(productName)}`;
}

/**
 * Nombre legible del producto vinculado a una promo.
 * Preferí match contra catálogo; si no hay, el slug del nom.
 */
export function resolvePromoProductDisplayName(input: {
  cod_prom_nom?: string | null;
  cod_prom_desc?: string | null;
  pro_nom?: string | null;
  pro_url_foto?: string | null;
  productos?: ReadonlyArray<{ pro_nom: string; pro_url_foto?: string | null }>;
}): string {
  if (input.pro_nom?.trim()) return input.pro_nom.trim();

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
  const match = productos.find((p) => normalizeProductNameForCodNom(p.pro_nom) === slugNorm);
  return match?.pro_nom?.trim() || slug;
}

/** Extrae `YYYY-MM-DD` de fechas ISO o date-only de la API. */
export function toDateInputValue(value: string | null | undefined): string {
  const normalized = value?.trim();
  if (!normalized) return '';
  const match = normalized.match(/^(\d{4}-\d{2}-\d{2})/);
  if (match) return match[1];
  const parsed = new Date(normalized);
  if (Number.isNaN(parsed.getTime())) return '';
  const year = parsed.getFullYear();
  const month = String(parsed.getMonth() + 1).padStart(2, '0');
  const day = String(parsed.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}
