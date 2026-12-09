import type { AddToCartInput, Cart, Order } from '../model/order.entity';

export type TestPaymentResult = 'aprobado' | 'rechazado';

export interface OrdersPort {
  getCart(signal?: AbortSignal): Promise<Cart>;
  addItem(input: AddToCartInput): Promise<Cart>;
  updateItem(productoId: string, cantidad: number): Promise<Cart>;
  removeItem(productoId: string): Promise<Cart>;
  checkout(): Promise<Order>;
  payOrder(id: string, resultado: TestPaymentResult): Promise<Order>;
  listOrders(signal?: AbortSignal): Promise<Order[]>;
  getOrder(id: string, signal?: AbortSignal): Promise<Order>;
}
