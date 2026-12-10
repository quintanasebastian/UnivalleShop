import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  NotFoundException,
  ServiceUnavailableException,
} from '@nestjs/common';

import {
  CartItemNotFoundError,
  CartNotFoundError,
  InvalidCartError,
} from '../domain/aggregates/cart.aggregate.js';
import {
  CatalogUnavailableError,
  ProductStockError,
} from '../domain/errors/catalog.errors.js';
import { InvalidOrderItemError } from '../domain/entities/order-item.entity.js';
import {
  InvalidOrderError,
  InvalidOrderStatusError,
  OrderAccessDeniedError,
  OrderNotFoundError,
} from '../domain/aggregates/order.aggregate.js';

import { PaymentsUnavailableError } from '../domain/ports/services/payments.port.js';

export function mapDomainErrorToHttp(error: unknown): never {
  if (
    error instanceof CartNotFoundError ||
    error instanceof CartItemNotFoundError ||
    error instanceof OrderNotFoundError
  ) {
    throw new NotFoundException(error.message);
  }

  if (error instanceof OrderAccessDeniedError) {
    throw new ForbiddenException(error.message);
  }

  if (error instanceof ProductStockError) {
    throw new ConflictException(error.message);
  }

  if (error instanceof CatalogUnavailableError || error instanceof PaymentsUnavailableError) {
    throw new ServiceUnavailableException(error.message);
  }

  if (
    error instanceof InvalidCartError ||
    error instanceof InvalidOrderItemError ||
    error instanceof InvalidOrderError ||
    error instanceof InvalidOrderStatusError
  ) {
    throw new BadRequestException(error.message);
  }

  throw error;
}
