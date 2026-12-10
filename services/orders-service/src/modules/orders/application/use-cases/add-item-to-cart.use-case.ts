import { Inject, Injectable } from '@nestjs/common';

import { OrderItem } from '../../domain/entities/order-item.entity.js';
import { ProductStockError } from '../../domain/errors/catalog.errors.js';
import { CART_REPOSITORY } from '../../domain/ports/repositories/cart.repository.js';
import type { CartRepository } from '../../domain/ports/repositories/cart.repository.js';
import { GetCartUseCase } from './get-cart.use-case.js';
import { PRODUCT_STOCK_PORT } from '../../domain/ports/services/product-stock.port.js';
import type { ProductStockPort } from '../../domain/ports/services/product-stock.port.js';

export interface AddItemToCartInput {
  usuarioId: string;
  productoId: string;
  cantidad: number;
  imagen?: string;
}

@Injectable()
export class AddItemToCartUseCase {
  constructor(
    @Inject(CART_REPOSITORY)
    private readonly cartRepository: CartRepository,
    private readonly getCartUseCase: GetCartUseCase,
    @Inject(PRODUCT_STOCK_PORT)
    private readonly catalog: ProductStockPort,
  ) {}

  async execute(input: AddItemToCartInput) {
    const product = await this.catalog.find(input.productoId);
    if (product.estado === false) throw new ProductStockError('El producto ya no está disponible.');
    const item = OrderItem.create({
      productoId: input.productoId,
      nombre: product.nombre,
      precioUnitario: product.precio,
      cantidad: input.cantidad,
      imagen: product.imagen ?? input.imagen,
    });

    const cart = await this.getCartUseCase.execute(input.usuarioId);
    cart.addItem(item);

    return this.cartRepository.save(cart);
  }
}
