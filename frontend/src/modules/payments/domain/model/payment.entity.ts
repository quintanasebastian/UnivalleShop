export type PaymentMethod = 'tarjeta' | 'pse' | 'nequi' | 'efectivo' | 'simulado';
export type PaymentResult = 'aprobado' | 'rechazado';
export type PaymentStatus = 'pendiente' | 'aprobado' | 'rechazado';

export interface PaymentSummary {
  pedidoId: string;
  montoCentavos: number;
  estado: PaymentStatus;
  resultado?: PaymentResult;
  metodo: PaymentMethod;
  referencia: string;
  detalle?: string;
}

export interface ProcessPaymentInput {
  resultado: PaymentResult;
  metodo: PaymentMethod;
  detalle?: string;
}
