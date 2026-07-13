import type { SearchParamsInput } from './parseListSearchParams';

export function pickSearchParam(
    params: Record<string, string | string[] | undefined>,
    key: string
): string | undefined {
    const value = params[key];
    if (Array.isArray(value)) return value[0];
    return value;
}

export async function resolveSearchParams(
    searchParams: SearchParamsInput | undefined
): Promise<Record<string, string | string[] | undefined>> {
    if (!searchParams) return {};
    return Promise.resolve(searchParams);
}
