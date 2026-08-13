/**
 * Short human-readable address: street, barrio, localidad, provincia.
 * Used when saving Nominatim hits and when displaying legacy long `display_name` strings.
 */

export type NominatimAddress = {
    house_number?: string;
    road?: string;
    pedestrian?: string;
    path?: string;
    suburb?: string;
    neighbourhood?: string;
    neighborhood?: string;
    residential?: string;
    quarter?: string;
    city_district?: string;
    city?: string;
    town?: string;
    village?: string;
    municipality?: string;
    state?: string;
};

const DROP_PREFIX =
    /^(municipio|pedan[ií]a|departamento|partido|comuna|provincia)\b/i;
const POSTAL = /^[A-Z]?\d{4}[A-Z]{0,3}$/i;
const COUNTRY =
    /^(argentina|uruguay|chile|paraguay|bolivia|brasil|brazil)$/i;
const HOUSE_NUMBER = /^\d+[A-Za-z]?$/;

function joinUnique(parts: Array<string | undefined | null>): string {
    const seen = new Set<string>();
    const out: string[] = [];
    for (const part of parts) {
        const trimmed = part?.trim();
        if (!trimmed) continue;
        const key = trimmed.toLowerCase();
        if (seen.has(key)) continue;
        seen.add(key);
        out.push(trimmed);
    }
    return out.join(', ');
}

/** Build label from Nominatim `address` object (`addressdetails=1`). */
export function formatShortAddressFromNominatim(
    addr: NominatimAddress | undefined | null,
    fallback: string
): string {
    if (!addr) {
        return shortenDisplayName(fallback) || fallback.trim();
    }

    const road = addr.road || addr.pedestrian || addr.path;
    const street = joinUnique(
        road && addr.house_number
            ? [`${road} ${addr.house_number}`]
            : [road, addr.house_number]
    );

    const barrio =
        addr.suburb ||
        addr.neighbourhood ||
        addr.neighborhood ||
        addr.residential ||
        addr.quarter ||
        addr.city_district;

    const localidad = addr.city || addr.town || addr.village;
    const provincia = addr.state;

    const formatted = joinUnique([street, barrio, localidad, provincia]);
    if (formatted) return formatted;

    return shortenDisplayName(fallback) || fallback.trim();
}

/**
 * Heuristic for legacy Nominatim `display_name` strings already stored in DB.
 * Drops CP, país, municipio/pedanía/departamento noise.
 */
export function shortenDisplayName(raw: string | null | undefined): string {
    const trimmed = raw?.trim();
    if (!trimmed) return '';

    let parts = trimmed
        .split(',')
        .map((p) => p.trim())
        .filter(Boolean);

    parts = parts.filter(
        (p) => !DROP_PREFIX.test(p) && !POSTAL.test(p) && !COUNTRY.test(p)
    );

    if (parts.length === 0) return trimmed;

    let street = parts[0]!;
    let restStart = 1;

    if (HOUSE_NUMBER.test(parts[0]!) && parts[1]) {
        street = `${parts[1]} ${parts[0]}`;
        restStart = 2;
    } else if (parts[1] && HOUSE_NUMBER.test(parts[1])) {
        street = `${parts[0]} ${parts[1]}`;
        restStart = 2;
    }

    const rest = parts.slice(restStart);
    if (rest.length === 0) return street;

    let barrio: string | undefined;
    let localidad: string | undefined;
    let provincia: string | undefined;

    if (rest.length === 1) {
        localidad = rest[0];
    } else if (rest.length === 2) {
        localidad = rest[0];
        provincia = rest[1];
    } else {
        provincia = rest[rest.length - 1];
        localidad = rest[rest.length - 2];
        barrio = rest[rest.length - 3];
    }

    return joinUnique([street, barrio, localidad, provincia]) || trimmed;
}

/** Prefer structured Nominatim address; fall back to shortening display_name. */
export function formatShortAddress(
    raw: string | null | undefined,
    nominatimAddress?: NominatimAddress | null
): string {
    const fallback = raw?.trim() ?? '';
    if (nominatimAddress) {
        return formatShortAddressFromNominatim(nominatimAddress, fallback);
    }
    return shortenDisplayName(fallback) || fallback;
}
