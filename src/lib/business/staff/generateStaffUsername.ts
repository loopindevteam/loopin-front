/**
 * Username interno para alta de staff: slug de nombre+apellido + sufijo corto.
 * No se muestra en el formulario; se genera al mapear el request.
 */
export function slugifyStaffPart(value: string, maxLen = 12): string {
    return value
        .normalize('NFD')
        .replace(/\p{M}/gu, '')
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '')
        .slice(0, maxLen);
}

export function generateStaffUsername(esNom: string, esApe: string): string {
    const first = slugifyStaffPart(esNom);
    const last = slugifyStaffPart(esApe);
    const base = [first, last].filter(Boolean).join('.') || 'user';
    const suffix = Math.random().toString(36).slice(2, 6);
    return `${base}.${suffix}`.slice(0, 48);
}
