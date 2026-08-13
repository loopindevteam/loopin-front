import type { CodigoPromocional } from '@/types/domain/codigos';

/**
 * Stable list key for public promo codes.
 * Prefer `neg_id:suc_id:code` when the publicos contract includes branch ids.
 */
export function codigoPromocionalListKey(codigo: CodigoPromocional): string {
    const code = codigo.cod_prom_publico?.trim() || 'promo';
    if (codigo.neg_id != null && codigo.suc_id != null) {
        return `${codigo.neg_id}:${codigo.suc_id}:${code}`;
    }
    return code;
}
