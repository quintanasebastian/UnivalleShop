import { Injectable } from '@nestjs/common';
import { PaymentsUnavailableError } from '../../domain/ports/services/payments.port.js';
import type {
  PaymentMethod,
  PaymentRecord,
  PaymentResult,
  PaymentsPort,
} from '../../domain/ports/services/payments.port.js';

@Injectable()
export class PaymentsHttpAdapter implements PaymentsPort {
  private headers(): Record<string, string> {
    return {
      'Content-Type': 'application/json',
      ...(process.env.INTERNAL_TOKEN ? { 'x-internal-token': process.env.INTERNAL_TOKEN } : {}),
    };
  }

  private baseUrl(): string {
    return (process.env.PAYMENTS_SERVICE_URL ?? 'http://localhost:3004').replace(/\/+$/, '');
  }

  async initiate(pedidoId: string, montoCentavos: number): Promise<PaymentRecord> {
    try {
      const response = await fetch(`${this.baseUrl()}/pagos/iniciar`, {
        method: 'POST',
        headers: this.headers(),
        body: JSON.stringify({ pedidoId, montoCentavos }),
        signal: AbortSignal.timeout(5000),
      });
      if (response.ok) {
        return (await response.json()) as PaymentRecord;
      }
      await response.body?.cancel();
    } catch {
      throw new PaymentsUnavailableError('No fue posible iniciar la orden de pago. Puedes intentarlo de nuevo.');
    }
    throw new PaymentsUnavailableError('No fue posible iniciar la orden de pago. Puedes intentarlo de nuevo.');
  }

  async record(
    pedidoId: string,
    montoCentavos: number,
    resultado: PaymentResult,
    metodo: PaymentMethod = 'simulado',
    detalle?: string,
  ): Promise<PaymentRecord> {
    try {
      const response = await fetch(`${this.baseUrl()}/pagos`, {
        method: 'POST',
        headers: this.headers(),
        body: JSON.stringify({
          pedidoId,
          montoCentavos,
          resultado,
          metodo,
          ...(detalle ? { detalle } : {}),
        }),
        signal: AbortSignal.timeout(5000),
      });
      if (response.ok) {
        const payment = (await response.json()) as PaymentRecord;
        if (payment.resultado === 'aprobado' || payment.resultado === 'rechazado') {
          return payment;
        }
      } else {
        await response.body?.cancel();
      }
    } catch {
      throw new PaymentsUnavailableError('No fue posible confirmar el pago. Puedes volver a intentarlo.');
    }
    throw new PaymentsUnavailableError('No fue posible confirmar el pago. Puedes volver a intentarlo.');
  }

  async findByOrderId(pedidoId: string): Promise<PaymentRecord | null> {
    try {
      const response = await fetch(`${this.baseUrl()}/pagos/${encodeURIComponent(pedidoId)}`, {
        method: 'GET',
        headers: this.headers(),
        signal: AbortSignal.timeout(5000),
      });
      if (response.status === 404) {
        await response.body?.cancel();
        return null;
      }
      if (response.ok) {
        return (await response.json()) as PaymentRecord;
      }
      await response.body?.cancel();
    } catch {
      return null;
    }
    return null;
  }
}
