import type { ProductCategory } from '../../domain/aggregates/product.aggregate.js';
import type { ProductRepository } from '../../domain/ports/repositories/product.repository.js';

export interface FindAllProductsInput {
  categoria?: ProductCategory;
}

export class FindAllProductsUseCase {
  constructor(private readonly productRepository: ProductRepository) {}

  async execute(input: FindAllProductsInput = {}) {
    return this.productRepository.findAll(input.categoria);
  }
}
