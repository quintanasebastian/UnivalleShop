export const PAYMENT_METHODS = ['tarjeta', 'pse', 'nequi', 'efectivo', 'simulado'] as const;
export const PAYMENT_RESULTS = ['aprobado', 'rechazado'] as const;
export const PAYMENT_STATUSES = ['pendiente', 'aprobado', 'rechazado'] as const;

export type PaymentMethod = (typeof PAYMENT_METHODS)[number];
export type PaymentResult = (typeof PAYMENT_RESULTS)[number];
export type PaymentStatus = (typeof PAYMENT_STATUSES)[number];

export interface Payment {
  pedidoId: string;
  montoCentavos: number;
  estado: PaymentStatus;
  resultado?: PaymentResult;
  metodo: PaymentMethod;
  referencia: string;
  detalle?: string;
}

export interface CreatePaymentIntentInput {
  pedidoId: string;
  montoCentavos: number;
  metodo?: PaymentMethod;
  referencia: string;
}

export interface ProcessPaymentInput {
  pedidoId: string;
  montoCentavos: number;
  resultado: PaymentResult;
  metodo?: PaymentMethod;
  detalle?: string;
  referencia: string;
}

export interface PaymentRepository {
  findByOrderId(pedidoId: string): Promise<Payment | null>;
  createIntent(input: CreatePaymentIntentInput): Promise<Payment>;
  finalizeOnce(input: ProcessPaymentInput): Promise<Payment>;
}

export const PAYMENT_REPOSITORY = Symbol('PAYMENT_REPOSITORY');

export class PaymentAmountConflictError extends Error {}
export class PaymentNotFoundError extends Error {}

export function buildPaymentReference(pedidoId: string): string {
  return `PAY-${pedidoId.slice(-6).toUpperCase()}`;
}
