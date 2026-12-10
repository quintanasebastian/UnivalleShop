import { Inject, Injectable } from '@nestjs/common';

import {
  OrderAccessDeniedError,
  OrderNotFoundError,
} from '../../domain/entities/order.entity.js';
import { ORDER_REPOSITORY } from '../../domain/ports/repositories/order.repository.js';
import type { OrderRepository } from '../../domain/ports/repositories/order.repository.js';
import { PAYMENTS_PORT } from '../../domain/ports/services/payments.port.js';
import type { PaymentsPort } from '../../domain/ports/services/payments.port.js';

export interface FindOrderByIdInput {
  usuarioId: string;
  id: string;
}

@Injectable()
export class FindOrderByIdUseCase {
  constructor(
    @Inject(ORDER_REPOSITORY)
    private readonly orderRepository: OrderRepository,
    @Inject(PAYMENTS_PORT)
    private readonly payments: PaymentsPort,
  ) {}

  async execute(input: FindOrderByIdInput) {
    const order = await this.orderRepository.findById(input.id);

    if (!order) {
      throw new OrderNotFoundError();
    }

    if (!order.isOwnedBy(input.usuarioId)) {
      throw new OrderAccessDeniedError();
    }

    const pago = await this.payments.findByOrderId(order.id);
    return {
      ...order.toJSON(),
      ...(pago ? { pago } : {}),
    };
  }
}
