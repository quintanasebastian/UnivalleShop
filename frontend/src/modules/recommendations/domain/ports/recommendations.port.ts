import type { Product } from '../../../catalog/domain/model/product.entity';

export interface RecommendationsPort {
  list(signal?: AbortSignal): Promise<Product[]>;
}
