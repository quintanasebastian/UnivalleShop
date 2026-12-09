export type PaymentResult = 'aprobado' | 'rechazado';

export interface Payment {
  pedidoId: string;
  montoCentavos: number;
  resultado: PaymentResult;
}

export interface PaymentRepository {
  createOnce(payment: Payment): Promise<Payment>;
}

export const PAYMENT_REPOSITORY = Symbol('PAYMENT_REPOSITORY');

export class PaymentAmountConflictError extends Error {}
