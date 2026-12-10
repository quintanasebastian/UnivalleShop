import type { PaymentSummary } from '../../../payments/domain/model/payment.entity';

export type OrderStatus = 'pendiente' | 'confirmado' | 'cancelado';
export type CartStatus = 'activo' | 'finalizado';

export interface CartItem {
  productoId: string;
  nombre: string;
  precioUnitario: number;
  cantidad: number;
  subtotal: number;
  imagen?: string;
}

export interface Cart {
  id: string;
  usuarioId: string;
  items: CartItem[];
  subtotal: number;
  estado: CartStatus;
  createdAt?: string;
  updatedAt?: string;
}

export interface Order {
  id: string;
  usuarioId: string;
  items: CartItem[];
  subtotal: number;
  total: number;
  estado: OrderStatus;
  pago?: PaymentSummary;
  createdAt?: string;
  updatedAt?: string;
}

export interface AddToCartInput {
  productoId: string;
  nombre: string;
  precioUnitario: number;
  cantidad: number;
  imagen?: string;
}
