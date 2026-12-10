import { ProductNotFoundError } from '../../domain/aggregates/product.aggregate.js';
import type { ProductRepository } from '../../domain/ports/repositories/product.repository.js';

export class DeleteProductUseCase {
  constructor(private readonly productRepository: ProductRepository) {}

  async execute(id: string): Promise<void> {
    const product = await this.productRepository.findById(id);

    if (!product) {
      throw new ProductNotFoundError();
    }

    await this.productRepository.delete(id);
  }
}
