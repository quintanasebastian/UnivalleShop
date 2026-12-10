import type { OrderRepository } from '../../domain/ports/repositories/order.repository.js';

export class FindOrdersByUserUseCase {
  constructor(private readonly orderRepository: OrderRepository) {}

  execute(usuarioId: string) {
    return this.orderRepository.findByUser(usuarioId);
  }
}
