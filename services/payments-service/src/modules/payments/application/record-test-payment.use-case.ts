import { Inject, Injectable } from '@nestjs/common';
import { PAYMENT_REPOSITORY, PaymentAmountConflictError } from '../domain/payment.js';
import type { Payment, PaymentRepository } from '../domain/payment.js';

@Injectable()
export class RecordTestPayment {
  constructor(@Inject(PAYMENT_REPOSITORY) private readonly repository: PaymentRepository) {}

  async execute(payment: Payment) {
    const recorded = await this.repository.createOnce(payment);
    if (recorded.montoCentavos !== payment.montoCentavos) {
      throw new PaymentAmountConflictError('El importe del pedido cambió después de registrar el pago.');
    }
    return recorded;
  }
}
