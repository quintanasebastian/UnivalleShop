import type { ProcessPaymentInput } from '../domain/model/payment.entity';
import type { PaymentsPort } from '../domain/ports/payments.port';

export function processOrderPayment(
  port: PaymentsPort,
  orderId: string,
  input: ProcessPaymentInput,
) {
  return port.payOrder(orderId, input);
}
