import type { Order } from '../../../orders/domain/model/order.entity';
import type { ProcessPaymentInput } from '../model/payment.entity';

export interface PaymentsPort {
  payOrder(orderId: string, input: ProcessPaymentInput): Promise<Order>;
}
