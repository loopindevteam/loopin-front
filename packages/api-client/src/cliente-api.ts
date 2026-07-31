import {
  birthdayCouponsResponseSchema,
  clienteCouponsResponseSchema,
  clienteEstadoMensajeResponseSchema,
  clienteProfileResponseSchema,
  clienteProfileUpdateResponseSchema,
  clienteRegisterResponseSchema,
  generateClienteCouponResponseSchema,
  redeemPointsCodeResponseSchema,
  terminosAceptacionRequestSchema,
  terminosAceptacionResponseSchema,
  terminosActualResponseSchema,
  terminosEstadoResponseSchema,
  type ClienteProfileUpdateRequest,
  type ClienteRegisterRequest,
  type ClienteCouponStatusId,
  type GenerateClienteCouponRequest,
  type RedeemPointsCodeRequest,
  type TerminosAceptacionRequest,
  roleValidationResponseSchema,
  usuarioLoginResponseSchema,
} from '@loopin/api-contracts';
import type { ApiClient } from './client';

export class ClienteApi {
  constructor(private readonly api: ApiClient) {}

  recordLogin() {
    return this.api.post('/usuarios/login', usuarioLoginResponseSchema);
  }

  /** True si el UID ya existe en la BD y esta activo. */
  validateUsuarioExists() {
    return this.api.get('/usuarios/validate', roleValidationResponseSchema);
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

  getClienteCoupons(status: ClienteCouponStatusId) {
    return this.api.get(`/codigos_clientes/${status}`, clienteCouponsResponseSchema);
  }

  generateClienteCoupon(request: GenerateClienteCouponRequest) {
    return this.api.post('/codigos_clientes', generateClienteCouponResponseSchema, request);
  }

  redeemPointsCode(request: RedeemPointsCodeRequest) {
    return this.api.post('/codigos_puntos/canjear', redeemPointsCodeResponseSchema, request);
  }

  registerCliente(request: ClienteRegisterRequest) {
    return this.api.post('/usuarios/cliente', clienteRegisterResponseSchema, request);
  }

  updateProfile(request: ClienteProfileUpdateRequest) {
    return this.api.put('/usuarios/cliente', clienteProfileUpdateResponseSchema, request);
  }

  /** Baja logica del cliente autenticado. Idempotente. */
  deactivateCliente() {
    return this.api.delete('/usuarios/cliente', clienteEstadoMensajeResponseSchema);
  }

  /** Reactiva un cliente dado de baja. Requiere auth Firebase reciente. */
  reactivateCliente() {
    return this.api.post(
      '/usuarios/cliente/reactivar',
      clienteEstadoMensajeResponseSchema
    );
  }

  /** Documento actual de TyC (público; no requiere aceptación vigente). */
  getTerminosActual() {
    return this.api.get('/terminos/actual', terminosActualResponseSchema);
  }

  /** Estado de aceptación del usuario autenticado. */
  getTerminosEstado() {
    return this.api.get('/usuarios/terminos/estado', terminosEstadoResponseSchema);
  }

  aceptarTerminos(request: TerminosAceptacionRequest) {
    const payload = terminosAceptacionRequestSchema.parse(request);
    return this.api.post(
      '/usuarios/terminos/aceptaciones',
      terminosAceptacionResponseSchema,
      payload
    );
  }
}
