import { buildPaymentReference } from '../domain/payment.js';
import type { PaymentMethod, PaymentRepository, PaymentResult } from '../domain/payment.js';

export interface RecordTestPaymentCommand {
  pedidoId: string;
  montoCentavos: number;
  resultado: PaymentResult;
  metodo?: PaymentMethod;
  detalle?: string;
}

export class RecordTestPayment {
  constructor(private readonly repository: PaymentRepository) {}

  async execute(payment: RecordTestPaymentCommand) {
    const recorded = await this.repository.finalizeOnce({
      pedidoId: payment.pedidoId,
      montoCentavos: payment.montoCentavos,
      resultado: payment.resultado,
      metodo: payment.metodo ?? 'simulado',
      detalle: payment.detalle?.trim() || undefined,
      referencia: buildPaymentReference(payment.pedidoId),
    });
    recorded.assertAmountMatches(
      payment.montoCentavos,
      'El importe del pedido cambió después de registrar el pago.',
    );
    return recorded;
  }
}
