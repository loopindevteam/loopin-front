import {
  birthdayCouponsResponseSchema,
  clienteCouponsResponseSchema,
  clienteProfileResponseSchema,
  clienteProfileUpdateResponseSchema,
  clienteRegisterResponseSchema,
  generateClienteCouponResponseSchema,
  redeemPointsCodeResponseSchema,
  type ClienteProfileUpdateRequest,
  type ClienteRegisterRequest,
  type ClienteCouponStatusId,
  type GenerateClienteCouponRequest,
  type RedeemPointsCodeRequest,
  roleValidationResponseSchema,
  usuarioLoginResponseSchema,
} from '@loopin/api-contracts';
import type { ApiClient } from './client';

export class ClienteApi {
  constructor(private readonly api: ApiClient) {}

  recordLogin() {
    return this.api.post('/usuarios/login', usuarioLoginResponseSchema);
  }

  /** True si el UID ya existe en la BD (mismo contrato que web `/usuarios/validate`). */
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
}
