// Reconciliación pendiente: docs/MOBILE_RECONCILIACION.md (A-01, C-08, C-09).
import type { CuponApi, EncargadoProductoApi } from '@loopin/api-client';
import {
  PRO_TIPO_PRODUCTO_REGALO,
  type CreateCuponPromocionRequest,
  type EncargadoProducto,
} from '@loopin/api-contracts';
import * as FileSystem from 'expo-file-system';
import { normalizeImageUrl } from '@/utils/imageUrl';

const SIN_TERMINOS = 'Sin términos y condiciones';

export type CreateCumpleanosCouponInput = {
  cod_prom_publico: string;
  cod_prom_uso_max: number;
  cod_prom_nom: string;
  cod_prom_desc: string;
  cod_prom_tyc: string;
};

export type CreateCumpleanosResult = {
  pro_id: number;
  enviadoARevision: boolean;
  mensaje: string;
};

function nextYearJan1Iso() {
  const nextYear = new Date();
  nextYear.setFullYear(nextYear.getFullYear() + 1, 0, 1);
  nextYear.setHours(0, 0, 0, 0);
  return nextYear.toISOString();
}

function guessExt(url: string): string {
  const path = url.split('?')[0]?.toLowerCase() ?? '';
  if (path.endsWith('.png')) return 'png';
  if (path.endsWith('.webp')) return 'webp';
  if (path.endsWith('.gif')) return 'gif';
  return 'jpg';
}

async function downloadTemplatePhoto(fotoUrl: string): Promise<{ uri: string; name: string; type: string }> {
  const url = normalizeImageUrl(fotoUrl);
  if (!url) {
    throw new Error('El producto elegido no tiene foto. Elegí otro o cargale una imagen primero.');
  }

  const ext = guessExt(url);
  const dest = `${FileSystem.cacheDirectory}cumple-template-${Date.now()}.${ext}`;
  const result = await FileSystem.downloadAsync(url, dest);
  if (result.status !== 200) {
    throw new Error('No pudimos copiar la foto del producto. Probá con otro producto.');
  }

  const type =
    ext === 'png' ? 'image/png' : ext === 'webp' ? 'image/webp' : ext === 'gif' ? 'image/gif' : 'image/jpeg';

  return { uri: result.uri, name: `cumple-template.${ext}`, type };
}

/**
 * Alta de cumpleaños (paridad web `createCumpleanosFromTemplateAction`):
 * 1) clona producto plantilla como tip 3
 * 2) crea cupón promocional
 * 3) intenta publicar el producto
 */
export async function createCumpleanosFromTemplate(params: {
  productoApi: EncargadoProductoApi;
  cuponApi: CuponApi;
  template: EncargadoProducto;
  coupon: CreateCumpleanosCouponInput;
}): Promise<CreateCumpleanosResult> {
  const { productoApi, cuponApi, template, coupon } = params;
  const photo = await downloadTemplatePhoto(template.pro_url_foto ?? '');

  const formData = new FormData();
  formData.append('pro_nom', template.pro_nom.trim());
  formData.append('pro_tip_id', String(PRO_TIPO_PRODUCTO_REGALO));
  formData.append('pro_tyc', (template.pro_tyc?.trim() || SIN_TERMINOS));
  formData.append('pro_puntos_canje', '0');
  formData.append('pro_cantidad_disp', '0');
  formData.append('pro_activo', 'true');
  formData.append('foto', photo as never);

  const created = await productoApi.createProducto(formData);
  const proId = created.data?.pro_id;
  if (!proId) {
    throw new Error('El backend no devolvió el ID del producto de cumpleaños');
  }

  const couponPayload: CreateCuponPromocionRequest = {
    pro_id: proId,
    cod_prom_publico: coupon.cod_prom_publico.trim().toUpperCase(),
    cod_prom_nom: coupon.cod_prom_nom.trim(),
    cod_prom_desc: coupon.cod_prom_desc.trim(),
    cod_prom_uso_max: coupon.cod_prom_uso_max,
    cod_prom_tyc: coupon.cod_prom_tyc.trim() || SIN_TERMINOS,
    cod_prom_fecha_expiracion: nextYearJan1Iso(),
  };

  await cuponApi.createCodigoPromocional(couponPayload);

  let enviadoARevision = false;
  try {
    await productoApi.publicarProducto(proId);
    enviadoARevision = true;
  } catch {
    enviadoARevision = false;
  }

  return {
    pro_id: proId,
    enviadoARevision,
    mensaje: enviadoARevision
      ? 'Cupón de cumpleaños creado y producto enviado a revisión.'
      : 'Cupón de cumpleaños creado. El producto quedó en borrador; mandalo a revisión desde Productos.',
  };
}
