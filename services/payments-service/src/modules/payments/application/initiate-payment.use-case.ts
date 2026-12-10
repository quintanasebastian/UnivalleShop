import { Inject, Injectable } from '@nestjs/common';
import {
  buildPaymentReference,
  PAYMENT_REPOSITORY,
  PaymentAmountConflictError,
} from '../domain/payment.js';
import type { PaymentMethod, PaymentRepository } from '../domain/payment.js';

export interface InitiatePaymentCommand {
  pedidoId: string;
  montoCentavos: number;
  metodo?: PaymentMethod;
}

@Injectable()
export class InitiatePayment {
  constructor(@Inject(PAYMENT_REPOSITORY) private readonly repository: PaymentRepository) {}

  async execute(command: InitiatePaymentCommand) {
    const payment = await this.repository.createIntent({
      pedidoId: command.pedidoId,
      montoCentavos: command.montoCentavos,
      metodo: command.metodo ?? 'simulado',
      referencia: buildPaymentReference(command.pedidoId),
    });

    if (payment.montoCentavos !== command.montoCentavos) {
      throw new PaymentAmountConflictError('El importe del pedido cambió después de iniciar el pago.');
    }

    return payment;
  }
}
