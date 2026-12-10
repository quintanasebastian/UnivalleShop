import { buildPaymentReference } from '../domain/payment.js';
import type { PaymentMethod, PaymentRepository } from '../domain/payment.js';

export interface InitiatePaymentCommand {
  pedidoId: string;
  montoCentavos: number;
  metodo?: PaymentMethod;
}

export class InitiatePayment {
  constructor(private readonly repository: PaymentRepository) {}

  async execute(command: InitiatePaymentCommand) {
    const payment = await this.repository.createIntent({
      pedidoId: command.pedidoId,
      montoCentavos: command.montoCentavos,
      metodo: command.metodo ?? 'simulado',
      referencia: buildPaymentReference(command.pedidoId),
    });

    payment.assertAmountMatches(
      command.montoCentavos,
      'El importe del pedido cambió después de iniciar el pago.',
    );

    return payment;
  }
}
