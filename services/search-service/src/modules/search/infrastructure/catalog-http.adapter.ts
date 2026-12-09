import { Injectable } from '@nestjs/common';
import { CatalogUnavailableError } from '../domain/search.js';
import type { Product, ProductSource } from '../domain/search.js';

@Injectable()
export class CatalogSource implements ProductSource {
  async products(): Promise<Product[]> {
    const base = (process.env.CATALOG_SERVICE_URL ?? 'http://localhost:3002').replace(/\/+$/, '');
    const token = process.env.INTERNAL_TOKEN;
    try {
      const response = await fetch(base + '/products', {
        headers: token ? { 'x-internal-token': token } : {},
        signal: AbortSignal.timeout(4000),
      });
      if (!response.ok) throw new Error();
      const products: unknown = await response.json();
      if (!Array.isArray(products)) throw new Error();
      return products;
    } catch {
      throw new CatalogUnavailableError('No se pudo consultar Catálogo para la búsqueda.');
    }
  }
}
