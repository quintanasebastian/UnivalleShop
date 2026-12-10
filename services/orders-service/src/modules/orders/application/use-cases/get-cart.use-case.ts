import { Inject, Injectable } from '@nestjs/common';

import { Cart } from '../../domain/entities/cart.entity.js';
import { CART_REPOSITORY } from '../../domain/ports/repositories/cart.repository.js';
import type { CartRepository } from '../../domain/ports/repositories/cart.repository.js';
import { PRODUCT_STOCK_PORT } from '../../domain/ports/services/product-stock.port.js';
import type { ProductStockPort } from '../../domain/ports/services/product-stock.port.js';

@Injectable()
export class GetCartUseCase {
  constructor(
    @Inject(CART_REPOSITORY)
    private readonly cartRepository: CartRepository,
    @Inject(PRODUCT_STOCK_PORT)
    private readonly catalog: ProductStockPort,
  ) {}

  async execute(usuarioId: string): Promise<Cart> {
    const existing = await this.cartRepository.findActiveByUser(usuarioId);
    if (!existing) {
      return this.cartRepository.save(Cart.empty(usuarioId));
    }

    const itemsWithoutImage = existing.items.filter((item) => !item.imagen);
    if (itemsWithoutImage.length === 0) {
      return existing;
    }

    const resolved = await Promise.allSettled(
      itemsWithoutImage.map(async (item) => ({
        productoId: item.productoId,
        product: await this.catalog.find(item.productoId),
      })),
    );

    const imagesByProduct = new Map<string, string>();
    for (const entry of resolved) {
      if (entry.status === 'fulfilled' && entry.value.product.imagen) {
        imagesByProduct.set(entry.value.productoId, entry.value.product.imagen);
      }
    }

    if (imagesByProduct.size === 0) {
      return existing;
    }

    const hydrated = Cart.create({
      id: existing.id,
      usuarioId: existing.usuarioId,
      items: existing.items.map((item) =>
        item.imagen ? item.toData() : item.withImage(imagesByProduct.get(item.productoId)).toData(),
      ),
      estado: existing.estado,
      createdAt: existing.createdAt,
      updatedAt: existing.updatedAt,
    });

    return this.cartRepository.save(hydrated);
  }
}
