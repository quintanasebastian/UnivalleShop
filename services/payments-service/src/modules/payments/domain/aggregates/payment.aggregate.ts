import { AggregateRoot } from './aggregate-root.js';

export const PAYMENT_METHODS = ['tarjeta', 'pse', 'nequi', 'efectivo', 'simulado'] as const;
export const PAYMENT_RESULTS = ['aprobado', 'rechazado'] as const;
export const PAYMENT_STATUSES = ['pendiente', 'aprobado', 'rechazado'] as const;

export type PaymentMethod = (typeof PAYMENT_METHODS)[number];
export type PaymentResult = (typeof PAYMENT_RESULTS)[number];
export type PaymentStatus = (typeof PAYMENT_STATUSES)[number];

export interface PaymentData {
  pedidoId: string;
  montoCentavos: number;
  estado: PaymentStatus;
  resultado?: PaymentResult;
  metodo: PaymentMethod;
  referencia: string;
  detalle?: string;
}

export class PaymentAmountConflictError extends Error {}
export class PaymentNotFoundError extends Error {}

export function buildPaymentReference(pedidoId: string): string {
  return `PAY-${pedidoId.slice(-6).toUpperCase()}`;
}

/**
 * Aggregate Root del contexto de Pagos.
 * Garantiza la referencia del pago, consistencia del importe e idempotencia de estado.
 */
export class Payment extends AggregateRoot {
  private constructor(
    public readonly pedidoId: string,
    public readonly montoCentavos: number,
    public readonly estado: PaymentStatus,
    public readonly resultado: PaymentResult | undefined,
    public readonly metodo: PaymentMethod,
    public readonly referencia: string,
    public readonly detalle?: string,
  ) {
    super();
  }

  static restore(data: PaymentData): Payment {
    return new Payment(
      data.pedidoId,
      data.montoCentavos,
      data.estado,
      data.resultado,
      data.metodo,
      data.referencia,
      data.detalle,
    );
  }

  assertAmountMatches(expectedAmount: number, message: string): void {
    if (this.montoCentavos !== expectedAmount) {
      throw new PaymentAmountConflictError(message);
    }
  }

  toJSON(): PaymentData {
    return {
      pedidoId: this.pedidoId,
      montoCentavos: this.montoCentavos,
      estado: this.estado,
      ...(this.resultado ? { resultado: this.resultado } : {}),
      metodo: this.metodo,
      referencia: this.referencia,
      ...(this.detalle ? { detalle: this.detalle } : {}),
    };
  }
}

export { Payment as PaymentAggregate };
