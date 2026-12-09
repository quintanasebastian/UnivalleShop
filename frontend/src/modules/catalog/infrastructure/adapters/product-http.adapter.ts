import { request } from '../../../../shared/infrastructure/http-client';
import type { Product } from '../../domain/model/product.entity';
import type { ProductRepository } from '../../domain/ports/product.repository';

const productsPath = '/api/products';

export const productHttpAdapter: ProductRepository = {
  async getAll(filters, signal) {
    const params = new URLSearchParams();
    for (const [key, value] of Object.entries(filters)) {
      if (value !== '' && value !== undefined) params.set(key, String(value));
    }
    const products = await request<Product[]>(`/api/busqueda?${params}`, { signal });
    if (!Array.isArray(products)) throw new Error('La respuesta del catálogo no tiene el formato esperado.');
    return products;
  },
  getById(id, signal) {
    return request<Product>(`${productsPath}/${encodeURIComponent(id)}`, { signal });
  },
};
