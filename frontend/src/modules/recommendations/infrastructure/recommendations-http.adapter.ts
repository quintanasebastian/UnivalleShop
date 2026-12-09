import type { Product } from '../../catalog/domain/model/product.entity';
import { request } from '../../../shared/infrastructure/http-client';

export function getRecommendations(signal: AbortSignal) {
  return request<Product[]>('/api/recomendaciones', { signal });
}
