import { Inject, Injectable } from '@nestjs/common';
import { OrderAccessDeniedError, OrderNotFoundError } from '../../domain/entities/order.entity.js';
import { ORDER_REPOSITORY } from '../../domain/ports/repositories/order.repository.js';
import type { OrderRepository } from '../../domain/ports/repositories/order.repository.js';
import { PAYMENTS_PORT } from '../../domain/ports/services/payments.port.js';
import type { PaymentResult, PaymentsPort } from '../../domain/ports/services/payments.port.js';
import { PRODUCT_STOCK_PORT } from '../../domain/ports/services/product-stock.port.js';
import type { ProductStockPort } from '../../domain/ports/services/product-stock.port.js';

@Injectable()
export class ConfirmTestPaymentUseCase {
  constructor(
    @Inject(ORDER_REPOSITORY) private readonly orders: OrderRepository,
    @Inject(PAYMENTS_PORT) private readonly payments: PaymentsPort,
    @Inject(PRODUCT_STOCK_PORT) private readonly catalog: ProductStockPort,
  ) {}

  async execute(usuarioId: string, pedidoId: string, resultado: PaymentResult) {
    const order = await this.orders.findById(pedidoId);
    if (!order) throw new OrderNotFoundError();
    if (!order.isOwnedBy(usuarioId)) throw new OrderAccessDeniedError();
    if (order.estado !== 'pendiente') return order;

    const decision = await this.payments.record(order.id, Math.round(order.total * 100), resultado);
    if (decision === 'rechazado') {
      for (const item of order.items) {
        await this.catalog.restoreStock(item.productoId, item.cantidad, 'pedido:' + order.id);
      }
    }
    order.changeStatus(decision === 'aprobado' ? 'confirmado' : 'cancelado');
    return this.orders.save(order);
  }
}
