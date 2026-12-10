import { Injectable } from '@nestjs/common';
import { RecommendationSourceUnavailableError } from '../domain/recommendations.js';
import type {
  Cart,
  CartSource,
  CatalogSource,
  Order,
  OrderHistory,
  Product,
} from '../domain/recommendations.js';

function internalHeaders(identity: Record<string, string> = {}): Record<string, string> {
  const token = process.env.INTERNAL_TOKEN;
  return { ...identity, ...(token ? { 'x-internal-token': token } : {}) };
}

async function fetchJson<T>(
  url: string,
  operation: string,
  identity: Record<string, string> = {},
): Promise<T> {
  try {
    const response = await fetch(url, {
      headers: internalHeaders(identity),
      signal: AbortSignal.timeout(4000),
    });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    return (await response.json()) as T;
  } catch {
    throw new RecommendationSourceUnavailableError(operation);
  }
}

async function fetchList<T>(
  url: string,
  operation: string,
  identity: Record<string, string> = {},
): Promise<T[]> {
  const result = await fetchJson<unknown>(url, operation, identity);
  if (!Array.isArray(result)) {
    throw new RecommendationSourceUnavailableError(operation);
  }
  return result as T[];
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

@Injectable()
export class CartHttpAdapter implements CartSource {
  cart(userId: string): Promise<Cart | null> {
    const base = (process.env.ORDERS_SERVICE_URL ?? 'http://localhost:3003').replace(/\/+$/, '');
    return fetchJson<Cart | null>(
      base + '/carrito',
      'No se pudo consultar el carrito para recomendar productos.',
      { 'x-usuario-id': userId },
    );
  }
}
