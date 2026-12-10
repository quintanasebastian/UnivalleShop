import { Inject, Injectable } from '@nestjs/common';
import { PAYMENT_REPOSITORY, PaymentNotFoundError } from '../domain/payment.js';
import type { PaymentRepository } from '../domain/payment.js';

@Injectable()
export class GetPaymentByOrder {
  constructor(@Inject(PAYMENT_REPOSITORY) private readonly repository: PaymentRepository) {}

  async execute(pedidoId: string) {
    const payment = await this.repository.findByOrderId(pedidoId);
    if (!payment) {
      throw new PaymentNotFoundError('No existe un registro de pago para este pedido.');
    }
    return payment;
  }
}
