import { PaymentNotFoundError } from '../domain/payment.js';
import type { PaymentRepository } from '../domain/payment.js';

export class GetPaymentByOrder {
  constructor(private readonly repository: PaymentRepository) {}

  async execute(pedidoId: string) {
    const payment = await this.repository.findByOrderId(pedidoId);
    if (!payment) {
      throw new PaymentNotFoundError('No existe un registro de pago para este pedido.');
    }
    return payment;
  }
}
