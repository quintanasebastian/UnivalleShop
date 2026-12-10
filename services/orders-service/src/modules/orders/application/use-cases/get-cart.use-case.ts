import { Cart } from '../../domain/aggregates/cart.aggregate.js';
import type { CartRepository } from '../../domain/ports/repositories/cart.repository.js';
import type { ProductStockPort } from '../../domain/ports/services/product-stock.port.js';

export class GetCartUseCase {
  constructor(
    private readonly cartRepository: CartRepository,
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

    if (!existing.hydrateMissingImages(imagesByProduct)) {
      return existing;
    }

    return this.cartRepository.save(existing);
  }
}
