import type { Product } from '../../catalog/domain/model/product.entity';
import { request } from '../../../shared/infrastructure/http-client';
import type { RecommendationsPort } from '../domain/ports/recommendations.port';

export const recommendationsHttpAdapter: RecommendationsPort = {
  list(signal) {
    return request<Product[]>('/api/recomendaciones', { signal });
  },
};
