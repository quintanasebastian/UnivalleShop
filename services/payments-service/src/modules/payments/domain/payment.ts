import type {
  Payment,
  PaymentMethod,
  PaymentResult,
} from './aggregates/payment.aggregate.js';

export {
  PAYMENT_METHODS,
  PAYMENT_RESULTS,
  PAYMENT_STATUSES,
  Payment,
  PaymentAggregate,
  PaymentAmountConflictError,
  PaymentNotFoundError,
  buildPaymentReference,
} from './aggregates/payment.aggregate.js';
export type {
  PaymentData,
  PaymentMethod,
  PaymentResult,
  PaymentStatus,
} from './aggregates/payment.aggregate.js';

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
