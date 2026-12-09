import { Inject, Injectable } from '@nestjs/common';

import {
  OrderAccessDeniedError,
  OrderNotFoundError,
} from '../../domain/entities/order.entity.js';
import type { OrderStatus } from '../../domain/entities/order.entity.js';
import { ORDER_REPOSITORY } from '../../domain/ports/repositories/order.repository.js';
import type { OrderRepository } from '../../domain/ports/repositories/order.repository.js';

import { ConfirmTestPaymentUseCase } from './confirm-test-payment.use-case.js';

export interface ChangeOrderStatusInput {
  usuarioId: string;
  id: string;
  estado: OrderStatus;
}

@Injectable()
export class ChangeOrderStatusUseCase {
  constructor(
    @Inject(ORDER_REPOSITORY)
    private readonly orderRepository: OrderRepository,
    private readonly confirmTestPayment: ConfirmTestPaymentUseCase,
  ) {}

  async execute(input: ChangeOrderStatusInput) {
    const order = await this.orderRepository.findById(input.id);

    if (!order) {
      throw new OrderNotFoundError();
    }

    if (!order.isOwnedBy(input.usuarioId)) {
      throw new OrderAccessDeniedError();
    }

    if (order.estado === 'pendiente' && input.estado !== 'pendiente') {
      return this.confirmTestPayment.execute(
        input.usuarioId, input.id, input.estado === 'confirmado' ? 'aprobado' : 'rechazado',
      );
    }

    order.changeStatus(input.estado);

    return this.orderRepository.save(order);
  }
}
