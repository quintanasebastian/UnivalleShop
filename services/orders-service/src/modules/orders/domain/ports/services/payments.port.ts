export type PaymentResult = 'aprobado' | 'rechazado';

export interface PaymentsPort {
  record(pedidoId: string, montoCentavos: number, resultado: PaymentResult): Promise<PaymentResult>;
}

export const PAYMENTS_PORT = Symbol('PAYMENTS_PORT');

export class PaymentsUnavailableError extends Error {}
