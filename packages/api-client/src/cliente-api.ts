// Reconciliación pendiente: docs/MOBILE_RECONCILIACION.md (A-02).
import {
  birthdayCouponsResponseSchema,
  canjearCodigoPuntosRequestSchema,
  canjearCodigoPuntosResponseSchema,
  clienteProfileResponseSchema,
  crearTarjetaRequestSchema,
  historialTarjetaResponseSchema,
  productosResponseSchema,
  roleValidationResponseSchema,
  sucursalSchema,
  sucursalesResponseSchema,
  tarjetasResponseSchema,
  usuarioLoginResponseSchema,
  type CanjearCodigoPuntosRequest,
  type CrearTarjetaRequest,
} from '@loopin/api-contracts';
import type { ApiClient } from './client';

export class ClienteApi {
  constructor(private readonly api: ApiClient) {}

  recordLogin() {
    return this.api.post('/usuarios/login', usuarioLoginResponseSchema);
  }

  validateCliente() {
    return this.api.get('/usuarios/validate_cliente', roleValidationResponseSchema);
  }

  getProfile() {
    return this.api.get('/usuarios/ver_perfil', clienteProfileResponseSchema);
  }

  getBirthdayCoupons() {
    return this.api.get('/codigos_promocion/cumple', birthdayCouponsResponseSchema);
  }

  // =================== EXPLORAR (comercios) ===================

  getSucursales() {
    return this.api.get('/sucursales', sucursalesResponseSchema);
  }

  getSucursalById(id: number) {
    return this.api.get(`/sucursales/${id}`, sucursalSchema);
  }

  /**
   * Catálogo general paginado por cursor — no hay filtro server-side por
   * comercio, así que el detalle de comercio filtra client-side por
   * `suc_id`/`neg_id` (mismo approach que usa la web en modo
   * `by_sucursal_id`, ver `useProductos.ts`).
   */
  getProductos(cursor: number | null, limite = 20) {
    const params = new URLSearchParams({ limite: String(limite) });
    if (cursor != null) params.set('cursor', String(cursor));
    return this.api.get(`/productos?${params}`, productosResponseSchema);
  }

  // =================== CANJEAR CÓDIGO DE PUNTOS ===================

  canjearCodigoPuntos(data: CanjearCodigoPuntosRequest) {
    const payload = canjearCodigoPuntosRequestSchema.parse(data);
    return this.api.post('/codigos_puntos/canjear', canjearCodigoPuntosResponseSchema, payload);
  }

  // =================== CREDENCIALES / HISTORIAL ===================

  getTarjetas() {
    return this.api.get('/tarjetas/1', tarjetasResponseSchema);
  }

  getHistorialTarjeta(tarjetaId: number) {
    return this.api.get(`/historial_tarjeta/${tarjetaId}`, historialTarjetaResponseSchema);
  }

  crearTarjeta(data: CrearTarjetaRequest) {
    const payload = crearTarjetaRequestSchema.parse(data);
    return this.api.post('/tarjeta', tarjetasResponseSchema, payload);
  }
}
