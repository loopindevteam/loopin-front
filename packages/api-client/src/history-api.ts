import {
  clienteCardHistoryResponseSchema,
  clienteRedemptionHistoryResponseSchema,
} from '@loopin/api-contracts';
import type { ApiClient } from './client';

export class HistoryApi {
  constructor(private readonly api: ApiClient) {}

  getCardHistory(cardId: number) {
    return this.api.get(`/historial_tarjeta/${cardId}`, clienteCardHistoryResponseSchema);
  }

  getRedemptionHistory() {
    return this.api.get('/historial_canjes', clienteRedemptionHistoryResponseSchema);
  }
}
