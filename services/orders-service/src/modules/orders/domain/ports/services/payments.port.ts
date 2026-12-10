export type PaymentResult = 'aprobado' | 'rechazado';
export type PaymentStatus = 'pendiente' | 'aprobado' | 'rechazado';
export type PaymentMethod = 'tarjeta' | 'pse' | 'nequi' | 'efectivo' | 'simulado';

export interface PaymentRecord {
  pedidoId: string;
  montoCentavos: number;
  estado: PaymentStatus;
  resultado?: PaymentResult;
  metodo: PaymentMethod;
  referencia: string;
  detalle?: string;
}

export interface PaymentsPort {
  initiate(pedidoId: string, montoCentavos: number): Promise<PaymentRecord>;
  record(
    pedidoId: string,
    montoCentavos: number,
    resultado: PaymentResult,
    metodo?: PaymentMethod,
    detalle?: string,
  ): Promise<PaymentRecord>;
  findByOrderId(pedidoId: string): Promise<PaymentRecord | null>;
}

export const PAYMENTS_PORT = Symbol('PAYMENTS_PORT');

export class PaymentsUnavailableError extends Error {}
