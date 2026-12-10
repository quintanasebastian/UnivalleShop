import { OrderNotFoundError } from '../../domain/aggregates/order.aggregate.js';
import type { OrderRepository } from '../../domain/ports/repositories/order.repository.js';
import type { PaymentsPort } from '../../domain/ports/services/payments.port.js';

export interface FindOrderByIdInput {
  usuarioId: string;
  id: string;
}

export class FindOrderByIdUseCase {
  constructor(
    private readonly orderRepository: OrderRepository,
    private readonly payments: PaymentsPort,
  ) {}

  async execute(input: FindOrderByIdInput) {
    const order = await this.orderRepository.findById(input.id);

    if (!order) {
      throw new OrderNotFoundError();
    }

    order.assertOwnedBy(input.usuarioId);

    const pago = await this.payments.findByOrderId(order.id);
    return {
      ...order.toJSON(),
      ...(pago ? { pago } : {}),
    };
  }
}
