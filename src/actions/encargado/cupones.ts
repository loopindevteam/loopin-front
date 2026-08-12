'use server';

import type {
    CreateCuponPromocionRequest,
    CreateCuponPuntosRequest,
    CreateCuponPuntosResponse,
    PatchCodigoPromocionRequest,
    PatchCodigoPromocionResponse,
    RecargarCuponPromocionResponse,
    RecargarCuponPuntosResponse,
    RecargarCuponRequest,
    UpdateEstadoRequest,
    UpdateEstadoResponse,
    GetCumpleEncargadoResponse,
    RenovarCumpleRequest,
    RenovarCumpleResponse,
} from '@/types/codigos';
import { requireAnyRole, requireRole } from '@/lib/server/auth/requireAuth';
import { serverFetch } from '@/lib/server/api/serverFetch';
import { CACHE_TAGS } from '@/lib/server/cache/tags';
import { safeUpdateTags } from '@/lib/server/cache/safeUpdateTags';
import { toActionResult, type ActionResult } from '@/types/api/action-result';

function revalidateCuponTags() {
    safeUpdateTags(CACHE_TAGS.cupones, CACHE_TAGS.dashboard);
}

export async function createCuponPromocionAction(
    data: CreateCuponPromocionRequest
): Promise<ActionResult<unknown>> {
    const session = await requireRole('encargado');
    return toActionResult(async () => {
        const result = await serverFetch('/codigos_promocion', {
            method: 'POST',
            token: session.token,
            body: JSON.stringify(data),
        });
        revalidateCuponTags();
        return result;
    });
}

export async function createCuponPuntosAction(
    data: CreateCuponPuntosRequest
): Promise<ActionResult<CreateCuponPuntosResponse>> {
    const session = await requireRole('encargado');
    return toActionResult(async () => {
        const result = await serverFetch<CreateCuponPuntosResponse>('/codigos_puntos', {
            method: 'POST',
            token: session.token,
            body: JSON.stringify(data),
        });
        revalidateCuponTags();
        return result;
    });
}

export async function updateEstadoPromocionalAction(
    data: UpdateEstadoRequest
): Promise<ActionResult<UpdateEstadoResponse>> {
    const session = await requireRole('encargado');
    return toActionResult(async () => {
        const result = await serverFetch<UpdateEstadoResponse>(
            '/codigos_promocion/update_estado',
            {
                method: 'PUT',
                token: session.token,
                body: JSON.stringify(data),
            }
        );
        revalidateCuponTags();
        return result;
    });
}

export async function updateEstadoPuntosAction(
    data: UpdateEstadoRequest
): Promise<ActionResult<UpdateEstadoResponse>> {
    const session = await requireRole('encargado');
    return toActionResult(async () => {
        const result = await serverFetch<UpdateEstadoResponse>(
            '/codigos_puntos/update_estado',
            {
                method: 'PUT',
                token: session.token,
                body: JSON.stringify(data),
            }
        );
        revalidateCuponTags();
        return result;
    });
}

/**
 * Edición parcial de promoción común (tipo 1). No admite cumpleaños (409).
 * `cod_prom_cant_def` es capacidad total, no usos restantes.
 */
export async function patchCodigoPromocionAction(
    codPromId: number,
    data: PatchCodigoPromocionRequest
): Promise<ActionResult<PatchCodigoPromocionResponse>> {
    const session = await requireRole('encargado');
    return toActionResult(async () => {
        const result = await serverFetch<PatchCodigoPromocionResponse>(
            `/codigos_promocion/${codPromId}`,
            {
                method: 'PATCH',
                token: session.token,
                body: JSON.stringify(data),
            }
        );
        revalidateCuponTags();
        return result;
    });
}

/** No admite cupones de cumpleaños; el backend responde 409 (deben renovarse desde su endpoint). */
export async function recargarCuponPromocionAction(
    codPromId: number,
    data: RecargarCuponRequest
): Promise<ActionResult<RecargarCuponPromocionResponse>> {
    const session = await requireRole('encargado');
    return toActionResult(async () => {
        const result = await serverFetch<RecargarCuponPromocionResponse>(
            `/codigos_promocion/${codPromId}/recargar`,
            {
                method: 'PATCH',
                token: session.token,
                body: JSON.stringify(data),
            }
        );
        revalidateCuponTags();
        return result;
    });
}

export async function recargarCuponPuntosAction(
    codPunId: number,
    data: RecargarCuponRequest
): Promise<ActionResult<RecargarCuponPuntosResponse>> {
    const session = await requireRole('encargado');
    return toActionResult(async () => {
        const result = await serverFetch<RecargarCuponPuntosResponse>(
            `/codigos_puntos/${codPunId}/recargar`,
            {
                method: 'PATCH',
                token: session.token,
                body: JSON.stringify(data),
            }
        );
        revalidateCuponTags();
        return result;
    });
}

/**
 * Producto tipo `3` (cumpleaños) y su cupón único de la sucursal, derivados del token.
 * Admite encargado u operativo. El backend responde 404 si falta producto/cupón y
 * 409 si hay más de uno por datos históricos.
 */
export async function getCumpleEncargadoAction(): Promise<
    ActionResult<GetCumpleEncargadoResponse>
> {
    const session = await requireAnyRole(['encargado', 'operativo']);
    return toActionResult(async () => {
        return serverFetch<GetCumpleEncargadoResponse>('/codigos_promocion/cumple/encargado', {
            token: session.token,
        });
    });
}

/**
 * Renueva código, usos y vigencia del cupón de cumpleaños. Exclusivo de encargado:
 * activa el cupón de inmediato pero no publica ni modifica el producto.
 */
export async function renovarCumpleAction(
    data: RenovarCumpleRequest
): Promise<ActionResult<RenovarCumpleResponse>> {
    const session = await requireRole('encargado');
    return toActionResult(async () => {
        const result = await serverFetch<RenovarCumpleResponse>(
            '/codigos_promocion/cumple/renovar',
            {
                method: 'PUT',
                token: session.token,
                body: JSON.stringify(data),
            }
        );
        revalidateCuponTags();
        return result;
    });
}
