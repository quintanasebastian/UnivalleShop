import { OrderNotFoundError } from '../../domain/aggregates/order.aggregate.js';
import type { OrderStatus } from '../../domain/aggregates/order.aggregate.js';
import type { OrderRepository } from '../../domain/ports/repositories/order.repository.js';
import { ConfirmTestPaymentUseCase } from './confirm-test-payment.use-case.js';

export interface ChangeOrderStatusInput {
  usuarioId: string;
  id: string;
  estado: OrderStatus;
}

export class ChangeOrderStatusUseCase {
  constructor(
    private readonly orderRepository: OrderRepository,
    private readonly confirmTestPayment: ConfirmTestPaymentUseCase,
  ) {}

  async execute(input: ChangeOrderStatusInput) {
    const order = await this.orderRepository.findById(input.id);

    if (!order) {
      throw new OrderNotFoundError();
    }

    order.assertOwnedBy(input.usuarioId);

    if (order.estado === 'pendiente' && input.estado !== 'pendiente') {
      return this.confirmTestPayment.execute(
        input.usuarioId,
        input.id,
        input.estado === 'confirmado' ? 'aprobado' : 'rechazado',
      );
    }

    order.changeStatus(input.estado);

    return this.orderRepository.save(order);
  }
}
