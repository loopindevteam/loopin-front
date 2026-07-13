import type { Compra } from '@/types/venta';

/** Tamaño de página al recorrer el historial completo (solo usos legacy). */
export const VENTAS_FETCH_LIMITE = 100;

export function compraSearchFields(compra: Compra): (string | undefined | null)[] {
    return [
        compra.com_nro_ticket,
        compra.com_monto?.toString(),
        compra.usu_cli_dni,
    ];
}
