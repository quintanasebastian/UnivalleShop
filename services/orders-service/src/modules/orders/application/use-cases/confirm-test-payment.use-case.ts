import { OrderNotFoundError } from '../../domain/aggregates/order.aggregate.js';
import type { OrderRepository } from '../../domain/ports/repositories/order.repository.js';
import type { PaymentMethod, PaymentResult, PaymentsPort } from '../../domain/ports/services/payments.port.js';
import type { ProductStockPort } from '../../domain/ports/services/product-stock.port.js';

export class ConfirmTestPaymentUseCase {
  constructor(
    private readonly orders: OrderRepository,
    private readonly payments: PaymentsPort,
    private readonly catalog: ProductStockPort,
  ) {}

  async execute(
    usuarioId: string,
    pedidoId: string,
    resultado: PaymentResult,
    metodo: PaymentMethod = 'simulado',
    detalle?: string,
  ) {
    const order = await this.orders.findById(pedidoId);
    if (!order) throw new OrderNotFoundError();
    order.assertOwnedBy(usuarioId);
    if (order.estado !== 'pendiente') {
      const pago = await this.payments.findByOrderId(order.id);
      return {
        ...order.toJSON(),
        ...(pago ? { pago } : {}),
      };
    }

    const payment = await this.payments.record(
      order.id,
      Math.round(order.total * 100),
      resultado,
      metodo,
      detalle,
    );
    const decision = payment.resultado ?? resultado;

    if (decision === 'rechazado') {
      for (const item of order.items) {
        await this.catalog.restoreStock(item.productoId, item.cantidad, 'pedido:' + order.id);
      }
    }
    order.changeStatus(decision === 'aprobado' ? 'confirmado' : 'cancelado');
    const saved = await this.orders.save(order);

    return {
      ...saved.toJSON(),
      pago: payment,
    };
  }
}
