import { Logger, Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';

import { AddItemToCartUseCase } from './application/use-cases/add-item-to-cart.use-case.js';
import { ChangeOrderStatusUseCase } from './application/use-cases/change-order-status.use-case.js';
import { CheckoutUseCase } from './application/use-cases/checkout.use-case.js';
import { ConfirmTestPaymentUseCase } from './application/use-cases/confirm-test-payment.use-case.js';
import { FindOrderByIdUseCase } from './application/use-cases/find-order-by-id.use-case.js';
import { FindOrdersByUserUseCase } from './application/use-cases/find-orders-by-user.use-case.js';
import { GetCartUseCase } from './application/use-cases/get-cart.use-case.js';
import { RemoveCartItemUseCase } from './application/use-cases/remove-cart-item.use-case.js';
import { UpdateCartItemUseCase } from './application/use-cases/update-cart-item.use-case.js';
import { CART_REPOSITORY } from './domain/ports/repositories/cart.repository.js';
import type { CartRepository } from './domain/ports/repositories/cart.repository.js';
import { ORDER_REPOSITORY } from './domain/ports/repositories/order.repository.js';
import type { OrderRepository } from './domain/ports/repositories/order.repository.js';
import { SESSION_READER } from './domain/ports/security/session-reader.port.js';
import { LOGGER_PORT } from './domain/ports/services/logger.port.js';
import type { LoggerPort } from './domain/ports/services/logger.port.js';
import { PAYMENTS_PORT } from './domain/ports/services/payments.port.js';
import type { PaymentsPort } from './domain/ports/services/payments.port.js';
import { PRODUCT_STOCK_PORT } from './domain/ports/services/product-stock.port.js';
import type { ProductStockPort } from './domain/ports/services/product-stock.port.js';
import { CartMongoRepositoryAdapter } from './infrastructure/adapters/cart-mongo.repository.adapter.js';
import { CatalogStockAdapter } from './infrastructure/adapters/catalog-stock.adapter.js';
import { GatewayIdentityAdapter } from './infrastructure/adapters/gateway-identity.adapter.js';
import { OrderMongoRepositoryAdapter } from './infrastructure/adapters/order-mongo.repository.adapter.js';
import { PaymentsHttpAdapter } from './infrastructure/adapters/payments-http.adapter.js';
import { CartSchema, CartMongoSchema } from './infrastructure/schemas/cart.schema.js';
import {
  OrderSchema,
  OrderMongoSchema,
} from './infrastructure/schemas/order.schema.js';
import { CartController } from './presentation/controllers/cart.controller.js';
import { OrdersController } from './presentation/controllers/orders.controller.js';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: CartSchema.name, schema: CartMongoSchema },
      { name: OrderSchema.name, schema: OrderMongoSchema },
    ]),
  ],

  controllers: [CartController, OrdersController],

  providers: [
    {
      provide: CART_REPOSITORY,
      useClass: CartMongoRepositoryAdapter,
    },
    {
      provide: ORDER_REPOSITORY,
      useClass: OrderMongoRepositoryAdapter,
    },
    {
      provide: SESSION_READER,
      useClass: GatewayIdentityAdapter,
    },
    {
      provide: PRODUCT_STOCK_PORT,
      useClass: CatalogStockAdapter,
    },
    {
      provide: PAYMENTS_PORT,
      useClass: PaymentsHttpAdapter,
    },
    {
      provide: LOGGER_PORT,
      useFactory: () => new Logger(CheckoutUseCase.name),
    },

    {
      provide: GetCartUseCase,
      useFactory: (
        cartRepository: CartRepository,
        catalog: ProductStockPort,
      ) => new GetCartUseCase(cartRepository, catalog),
      inject: [CART_REPOSITORY, PRODUCT_STOCK_PORT],
    },
    {
      provide: AddItemToCartUseCase,
      useFactory: (
        cartRepository: CartRepository,
        getCartUseCase: GetCartUseCase,
        catalog: ProductStockPort,
      ) => new AddItemToCartUseCase(cartRepository, getCartUseCase, catalog),
      inject: [CART_REPOSITORY, GetCartUseCase, PRODUCT_STOCK_PORT],
    },
    {
      provide: UpdateCartItemUseCase,
      useFactory: (cartRepository: CartRepository) =>
        new UpdateCartItemUseCase(cartRepository),
      inject: [CART_REPOSITORY],
    },
    {
      provide: RemoveCartItemUseCase,
      useFactory: (cartRepository: CartRepository) =>
        new RemoveCartItemUseCase(cartRepository),
      inject: [CART_REPOSITORY],
    },
    {
      provide: CheckoutUseCase,
      useFactory: (
        cartRepository: CartRepository,
        orderRepository: OrderRepository,
        productStock: ProductStockPort,
        payments: PaymentsPort,
        logger: LoggerPort,
      ) =>
        new CheckoutUseCase(
          cartRepository,
          orderRepository,
          productStock,
          payments,
          logger,
        ),
      inject: [
        CART_REPOSITORY,
        ORDER_REPOSITORY,
        PRODUCT_STOCK_PORT,
        PAYMENTS_PORT,
        LOGGER_PORT,
      ],
    },
    {
      provide: ConfirmTestPaymentUseCase,
      useFactory: (
        orders: OrderRepository,
        payments: PaymentsPort,
        catalog: ProductStockPort,
      ) => new ConfirmTestPaymentUseCase(orders, payments, catalog),
      inject: [ORDER_REPOSITORY, PAYMENTS_PORT, PRODUCT_STOCK_PORT],
    },
    {
      provide: FindOrdersByUserUseCase,
      useFactory: (orderRepository: OrderRepository) =>
        new FindOrdersByUserUseCase(orderRepository),
      inject: [ORDER_REPOSITORY],
    },
    {
      provide: FindOrderByIdUseCase,
      useFactory: (
        orderRepository: OrderRepository,
        payments: PaymentsPort,
      ) => new FindOrderByIdUseCase(orderRepository, payments),
      inject: [ORDER_REPOSITORY, PAYMENTS_PORT],
    },
    {
      provide: ChangeOrderStatusUseCase,
      useFactory: (
        orderRepository: OrderRepository,
        confirmTestPayment: ConfirmTestPaymentUseCase,
      ) => new ChangeOrderStatusUseCase(orderRepository, confirmTestPayment),
      inject: [ORDER_REPOSITORY, ConfirmTestPaymentUseCase],
    },
  ],

  exports: [CART_REPOSITORY, ORDER_REPOSITORY],
})
export class OrdersModule {}
