import { request } from '../../../../shared/infrastructure/http-client';
import type { Order } from '../../../orders/domain/model/order.entity';
import type { PaymentsPort } from '../../domain/ports/payments.port';

const base = import.meta.env.VITE_ORDERS_API_URL ?? '/api/pedidos';

export const paymentsHttpAdapter: PaymentsPort = {
  payOrder(orderId, input) {
    return request<Order>(`${base}/pedidos/${encodeURIComponent(orderId)}/pago`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(input),
    });
  },
};
