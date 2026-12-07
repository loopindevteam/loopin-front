'use server';

import { PRO_TIPO_PRODUCTO_REGALO } from '@/types/product';
import type { CreateCuponPromocionRequest } from '@/types/codigos';
import { requireRole } from '@/lib/server/auth/requireAuth';
import { serverFetch } from '@/lib/server/api/serverFetch';
import { throwMultipartHttpError } from '@/lib/server/api/throwMultipartHttpError';
import { CACHE_TAGS } from '@/lib/server/cache/tags';
import { safeUpdateTags } from '@/lib/server/cache/safeUpdateTags';
import { parseContract } from '@/api/contract';
import {
    createProductResponseSchema,
    type CreateProductResponse,
} from '@/types/domain/product';
import { toActionResult, type ActionResult } from '@/types/api/action-result';

const SIN_TERMINOS = 'Sin términos y condiciones';

export type CreateCumpleanosFromTemplateInput = {
    template: {
        pro_nom: string;
        pro_url_foto: string;
        pro_tyc?: string | null;
    };
    coupon: {
        cod_prom_publico: string;
        cod_prom_uso_max: number;
        cod_prom_nom: string;
        cod_prom_desc: string;
        cod_prom_tyc: string;
    };
};

export type CreateCumpleanosFromTemplateResult = {
    pro_id: number;
    enviadoARevision: boolean;
    /** Se usó el producto de un alta anterior (con su foto), no la plantilla elegida. */
    reusoProducto: boolean;
    mensaje: string;
};

/**
 * Se agrega al mensaje de éxito cuando se reusó el producto de un alta
 * anterior. Sin `export`: un archivo 'use server' solo exporta funciones async.
 */
const CUMPLEANOS_REUSO_PRODUCTO_AVISO =
    'Usamos el producto de cumpleaños que ya habías empezado a crear: si querés otra foto, cambiala desde este panel.';

function guessImageExtension(contentType: string | null, url: string): string {
    const fromType = contentType?.split(';')[0]?.trim().toLowerCase();
    if (fromType === 'image/png') return 'png';
    if (fromType === 'image/webp') return 'webp';
    if (fromType === 'image/gif') return 'gif';
    if (fromType === 'image/jpeg' || fromType === 'image/jpg') return 'jpg';
    const path = url.split('?')[0]?.toLowerCase() ?? '';
    if (path.endsWith('.png')) return 'png';
    if (path.endsWith('.webp')) return 'webp';
    if (path.endsWith('.gif')) return 'gif';
    return 'jpg';
}

/** Producto de cumpleaños de la sucursal (`GET /productos/cumple/encargado`). */
type ProductoCumpleEncargadoResponse = {
    data: { pro_id: number; tiene_cupon: boolean } | null;
};

/**
 * Clona el producto plantilla como producto de cumpleaños (`pro_tip_id = 3`)
 * y devuelve su id.
 */
async function createCumpleanosProduct(
    input: CreateCumpleanosFromTemplateInput,
    token: string
): Promise<number> {
    const fotoUrl = input.template.pro_url_foto?.trim();
    if (!fotoUrl) {
        throw new Error(
            'El producto elegido no tiene foto. Elegí otro o cargale una imagen primero.'
        );
    }

    const imageResponse = await fetch(fotoUrl);
    if (!imageResponse.ok) {
        throw new Error(
            'No pudimos copiar la foto del producto. Probá con otro producto o recargá la imagen.'
        );
    }
    const imageBuffer = Buffer.from(await imageResponse.arrayBuffer());
    const contentType =
        imageResponse.headers.get('content-type') || 'image/jpeg';
    const ext = guessImageExtension(contentType, fotoUrl);
    const fotoFile = new File([imageBuffer], `cumple-template.${ext}`, {
        type: contentType.startsWith('image/') ? contentType : 'image/jpeg',
    });

    const formData = new FormData();
    formData.append('pro_nom', input.template.pro_nom.trim());
    formData.append('pro_tip_id', String(PRO_TIPO_PRODUCTO_REGALO));
    formData.append(
        'pro_tyc',
        (input.template.pro_tyc?.trim() || SIN_TERMINOS)
    );
    formData.append('pro_puntos_canje', '0');
    formData.append('pro_cantidad_disp', '0');
    formData.append('foto', fotoFile);

    const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL || '';
    const createProductResponse = await fetch(`${API_BASE}/productos`, {
        method: 'POST',
        headers: {
            Authorization: `Bearer ${token}`,
        },
        body: formData,
    });

    if (!createProductResponse.ok) {
        await throwMultipartHttpError(createProductResponse);
    }

    const productBody = parseContract(
        createProductResponseSchema,
        await createProductResponse.json(),
        'POST /productos (cumpleaños)'
    ) as CreateProductResponse;

    const proId = productBody.data?.pro_id;
    if (!proId) {
        throw new Error('No pudimos crear el producto de cumpleaños. Intentá de nuevo en unos minutos.');
    }
    return proId;
}

/**
 * Alta de cumpleaños sin UI de “producto tipo 3”:
 * 1) clona el producto plantilla como `pro_tip_id = 3` (o reusa el de un
 *    alta anterior que no llegó a crear el cupón)
 * 2) crea el cupón promocional asociado (`POST /codigos_promocion`)
 * 3) envía el producto a revisión (`POST /productos/{id}/publicar`)
 */
export async function createCumpleanosFromTemplateAction(
    input: CreateCumpleanosFromTemplateInput
): Promise<ActionResult<CreateCumpleanosFromTemplateResult>> {
    const session = await requireRole('encargado');
    return toActionResult(async () => {
        // Un alta anterior pudo crear el producto y fallar en el cupón: hay un
        // solo producto de cumpleaños por sucursal, así que se reusa ese en vez
        // de crear otro (el back rechazaría el segundo).
        const existing = await serverFetch<ProductoCumpleEncargadoResponse>(
            '/productos/cumple/encargado',
            { token: session.token }
        );
        if (existing.data?.tiene_cupon) {
            throw new Error(
                'Ya tenés un cupón de cumpleaños. Recargá la página para verlo.'
            );
        }
        const reusoProducto = existing.data != null;
        const proId =
            existing.data?.pro_id ?? (await createCumpleanosProduct(input, session.token));

        // Para cumple el back fija la expiración; enviamos una fecha futura válida.
        const nextYear = new Date();
        nextYear.setFullYear(nextYear.getFullYear() + 1);
        nextYear.setMonth(0, 1);
        nextYear.setHours(0, 0, 0, 0);

        const couponPayload: CreateCuponPromocionRequest = {
            pro_id: proId,
            cod_prom_publico: input.coupon.cod_prom_publico.trim().toUpperCase(),
            cod_prom_nom: input.coupon.cod_prom_nom.trim(),
            cod_prom_desc: input.coupon.cod_prom_desc.trim(),
            cod_prom_uso_max: input.coupon.cod_prom_uso_max,
            cod_prom_tyc: input.coupon.cod_prom_tyc.trim() || SIN_TERMINOS,
            cod_prom_fecha_expiracion: nextYear.toISOString(),
        };

        await serverFetch('/codigos_promocion', {
            method: 'POST',
            token: session.token,
            body: JSON.stringify(couponPayload),
        });

        let enviadoARevision = false;
        try {
            await serverFetch(`/productos/${proId}/publicar`, {
                method: 'POST',
                token: session.token,
                body: JSON.stringify({}),
            });
            enviadoARevision = true;
        } catch {
            // Cupón ya creado: no fallamos el alta si la solicitud de publicación falla.
            enviadoARevision = false;
        }

        safeUpdateTags(
            CACHE_TAGS.cupones,
            CACHE_TAGS.productos,
            CACHE_TAGS.dashboard,
            CACHE_TAGS.publicationRequests,
            CACHE_TAGS.businessCompliance
        );

        const mensaje = enviadoARevision
            ? 'Cupón de cumpleaños creado y producto enviado a revisión.'
            : 'Cupón de cumpleaños creado. El producto quedó en borrador; mandalo a revisión desde Productos.';
        return {
            pro_id: proId,
            enviadoARevision,
            reusoProducto,
            mensaje: reusoProducto ? `${mensaje} ${CUMPLEANOS_REUSO_PRODUCTO_AVISO}` : mensaje,
        };
    });
}
