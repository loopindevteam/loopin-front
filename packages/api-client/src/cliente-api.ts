import {
  birthdayCouponsResponseSchema,
  clienteProfileResponseSchema,
  roleValidationResponseSchema,
  usuarioLoginResponseSchema,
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
}
