import { Injectable } from '@nestjs/common';
import { PaymentsUnavailableError } from '../../domain/ports/services/payments.port.js';
import type { PaymentResult, PaymentsPort } from '../../domain/ports/services/payments.port.js';

@Injectable()
export class PaymentsHttpAdapter implements PaymentsPort {
  async record(pedidoId: string, montoCentavos: number, resultado: PaymentResult): Promise<PaymentResult> {
    const base = process.env.PAYMENTS_SERVICE_URL ?? 'http://localhost:3004';
    try {
      const response = await fetch(base + '/pagos', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(process.env.INTERNAL_TOKEN ? { 'x-internal-token': process.env.INTERNAL_TOKEN } : {}),
        },
        body: JSON.stringify({ pedidoId, montoCentavos, resultado }),
        signal: AbortSignal.timeout(5000),
      });
      if (response.ok) {
        const payment = await response.json() as { resultado?: PaymentResult };
        if (payment.resultado === 'aprobado' || payment.resultado === 'rechazado') return payment.resultado;
      } else {
        await response.body?.cancel();
      }
    } catch {
      throw new PaymentsUnavailableError('No fue posible confirmar el pago. Puedes volver a intentarlo.');
    }
    throw new PaymentsUnavailableError('No fue posible confirmar el pago. Puedes volver a intentarlo.');
  }
}
