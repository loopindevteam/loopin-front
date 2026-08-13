'use server';

import type {
    CompraAltaResponse,
    CompraAnularResponse,
    CompraFormData,
} from '@/types/venta';
import { requireAnyRole, requireRole } from '@/lib/server/auth/requireAuth';
import { serverFetch } from '@/lib/server/api/serverFetch';
import { CACHE_TAGS } from '@/lib/server/cache/tags';
import { safeUpdateTags } from '@/lib/server/cache/safeUpdateTags';
import { toActionResult, type ActionResult } from '@/types/api/action-result';

function revalidateVentaTags() {
    safeUpdateTags(CACHE_TAGS.ventas, CACHE_TAGS.dashboard);
}

export async function createVentaAction(
    data: CompraFormData
): Promise<ActionResult<CompraAltaResponse>> {
    const session = await requireAnyRole(['encargado', 'operativo']);
    return toActionResult(async () => {
        const hasDni = typeof data.usu_cli_dni === 'string' && data.usu_cli_dni.trim().length > 0;
        const hasCliId = typeof data.cli_id === 'number' && Number.isFinite(data.cli_id);
        if (hasDni === hasCliId) {
            throw new Error('Indicá exactamente un identificador de cliente (DNI o nº de cliente).');
        }

        const body = hasDni
            ? {
                  usu_cli_dni: data.usu_cli_dni!.trim(),
                  com_nro_ticket: data.com_nro_ticket,
                  com_monto: data.com_monto,
              }
            : {
                  cli_id: data.cli_id,
                  com_nro_ticket: data.com_nro_ticket,
                  com_monto: data.com_monto,
              };

        const result = await serverFetch<CompraAltaResponse>('/compras/alta', {
            method: 'POST',
            token: session.token,
            body: JSON.stringify(body),
        });
        revalidateVentaTags();
        return result;
    });
}

export async function anularVentaAction(
    idCompra: number
): Promise<ActionResult<CompraAnularResponse>> {
    const session = await requireRole('encargado');
    return toActionResult(async () => {
        const result = await serverFetch<CompraAnularResponse>(
            `/compras/anular/${idCompra}`,
            {
                method: 'POST',
                token: session.token,
                body: JSON.stringify({}),
            }
        );
        revalidateVentaTags();
        return result;
    });
}
