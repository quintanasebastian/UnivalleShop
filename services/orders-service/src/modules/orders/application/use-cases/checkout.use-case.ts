import { Inject, Injectable, Logger } from '@nestjs/common';

import { CartNotFoundError } from '../../domain/entities/cart.entity.js';
import { Order } from '../../domain/entities/order.entity.js';
import type { OrderItem, OrderItemData } from '../../domain/entities/order-item.entity.js';
import { ProductStockError } from '../../domain/errors/catalog.errors.js';
import { CART_REPOSITORY } from '../../domain/ports/repositories/cart.repository.js';
import type { CartRepository } from '../../domain/ports/repositories/cart.repository.js';
import { ORDER_REPOSITORY } from '../../domain/ports/repositories/order.repository.js';
import type { OrderRepository } from '../../domain/ports/repositories/order.repository.js';
import { PAYMENTS_PORT } from '../../domain/ports/services/payments.port.js';
import type { PaymentRecord, PaymentsPort } from '../../domain/ports/services/payments.port.js';
import { PRODUCT_STOCK_PORT } from '../../domain/ports/services/product-stock.port.js';
import type { ProductStockPort } from '../../domain/ports/services/product-stock.port.js';

@Injectable()
export class CheckoutUseCase {
  private readonly logger = new Logger(CheckoutUseCase.name);

  constructor(
    @Inject(CART_REPOSITORY)
    private readonly cartRepository: CartRepository,
    @Inject(ORDER_REPOSITORY)
    private readonly orderRepository: OrderRepository,
    @Inject(PRODUCT_STOCK_PORT)
    private readonly productStock: ProductStockPort,
    @Inject(PAYMENTS_PORT)
    private readonly payments: PaymentsPort,
  ) {}

  async execute(usuarioId: string): Promise<ReturnType<Order['toJSON']> & { pago?: PaymentRecord }> {
    const cart = await this.cartRepository.findActiveByUser(usuarioId);

    if (!cart) {
      throw new CartNotFoundError();
    }

    const order = Order.fromCart(cart);
    const reserved: OrderItem[] = [];
    const confirmedItems: OrderItemData[] = [];
    let savedOrder: Order | null = null;

    try {
      // 1. Reservar stock en Catalog Service (operación atómica allí).
      // Si un producto falla, se devuelve lo ya reservado en el catch.
      for (const item of order.items) {
        const product = await this.productStock.decreaseStock(item.productoId, item.cantidad);
        reserved.push(item);
        if (product.estado === false) throw new ProductStockError('El producto ya no está disponible.');
        confirmedItems.push({
          ...item.toData(),
          nombre: product.nombre,
          precioUnitario: product.precio,
          imagen: product.imagen ?? item.imagen,
        });
      }

      // 2. Persistir el pedido en estado pendiente en nuestra propia BD.
      savedOrder = await this.orderRepository.save(Order.create({ ...order.toJSON(), items: confirmedItems }));

      // 3. Cerrar el carrito solo cuando el pedido ya existe.
      await this.cartRepository.delete(cart.id);

      // 4. Iniciar la orden de pago simulada en Payments Service para llevar al usuario directo a pagar.
      let pago: PaymentRecord | undefined;
      try {
        pago = await this.payments.initiate(savedOrder.id, Math.round(savedOrder.total * 100));
      } catch (paymentError) {
        this.logger.warn(
          `No se pudo pre-iniciar el intento de pago para ${savedOrder.id}: ${String(paymentError)}`,
        );
      }

      return {
        ...savedOrder.toJSON(),
        ...(pago ? { pago } : {}),
      };
    } catch (error) {
      // Si el pedido llegó a guardarse pero no se pudo cerrar el carrito,
      // se elimina para no dejar un pedido duplicado/inconsistente.
      if (savedOrder) {
        try {
          await this.orderRepository.delete(savedOrder.id);
        } catch (cleanupError) {
          this.logger.error(
            `No se pudo eliminar el pedido ${savedOrder.id} durante la compensación.`,
            cleanupError instanceof Error ? cleanupError.stack : String(cleanupError),
          );
        }
      }

      for (const item of reserved.reverse()) {
        try {
          await this.productStock.restoreStock(item.productoId, item.cantidad);
        } catch (cleanupError) {
          this.logger.error(
            `No se pudo devolver el stock de ${item.productoId} durante la compensación.`,
            cleanupError instanceof Error ? cleanupError.stack : String(cleanupError),
          );
        }
      }

      throw error;
    }
  }
}
