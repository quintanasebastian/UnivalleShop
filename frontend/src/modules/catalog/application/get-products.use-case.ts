import type { ProductRepository, ProductSearch } from '../domain/ports/product.repository';

export function getProducts(repository: ProductRepository, filters: ProductSearch, signal?: AbortSignal) {
  return repository.getAll(filters, signal);
}

export function getProductDetail(repository: ProductRepository, id: string, signal?: AbortSignal) {
  return repository.getById(id, signal);
}
