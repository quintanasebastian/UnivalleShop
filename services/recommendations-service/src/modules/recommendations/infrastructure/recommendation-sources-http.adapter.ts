import { Injectable } from '@nestjs/common';
import { RecommendationSourceUnavailableError } from '../domain/recommendations.js';
import type { CatalogSource, Order, OrderHistory, Product } from '../domain/recommendations.js';

async function fetchList<T>(url: string, operation: string, identity: Record<string, string> = {}): Promise<T[]> {
  const token = process.env.INTERNAL_TOKEN;
  try {
    const response = await fetch(url, {
      headers: { ...identity, ...(token ? { 'x-internal-token': token } : {}) },
      signal: AbortSignal.timeout(4000),
    });
    if (!response.ok) throw new Error();
    const result: unknown = await response.json();
    if (!Array.isArray(result)) throw new Error();
    return result;
  } catch {
    throw new RecommendationSourceUnavailableError(operation);
  }
}

@Injectable()
export class CatalogHttpAdapter implements CatalogSource {
  products(): Promise<Product[]> {
    const base = (process.env.CATALOG_SERVICE_URL ?? 'http://localhost:3002').replace(/\/+$/, '');
    return fetchList(base + '/products', 'No se pudo consultar Catálogo para recomendar productos.');
  }
}

@Injectable()
export class OrderHistoryHttpAdapter implements OrderHistory {
  orders(userId: string): Promise<Order[]> {
    const base = (process.env.ORDERS_SERVICE_URL ?? 'http://localhost:3003').replace(/\/+$/, '');
    return fetchList(base + '/pedidos', 'No se pudo consultar el historial para recomendar productos.', {
      'x-usuario-id': userId,
    });
  }
}
