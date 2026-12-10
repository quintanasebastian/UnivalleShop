import { ProductNotFoundError } from '../../domain/aggregates/product.aggregate.js';
import type { ProductRepository } from '../../domain/ports/repositories/product.repository.js';

export class RestoreProductStockUseCase {
  constructor(private readonly productRepository: ProductRepository) {}

  async execute(id: string, cantidad: number, referencia?: string) {
    const updated = await this.productRepository.incrementStock(id, cantidad, referencia);

    if (!updated) {
      throw new ProductNotFoundError();
    }

    return updated;
  }
}
