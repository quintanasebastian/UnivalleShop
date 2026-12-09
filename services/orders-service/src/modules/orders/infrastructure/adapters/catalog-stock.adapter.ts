import { Injectable } from '@nestjs/common';

import {
  CatalogUnavailableError,
  ProductStockError,
} from '../../domain/errors/catalog.errors.js';
import type { CatalogProduct, ProductStockPort } from '../../domain/ports/services/product-stock.port.js';

const CATALOG_SERVICE_URL = (
  process.env.CATALOG_SERVICE_URL ?? 'http://localhost:3002'
).replace(/\/+$/, '');

const TIMEOUT_MS = Number(process.env.CATALOG_REQUEST_TIMEOUT_MS ?? 5000);

const INTERNAL_TOKEN = process.env.INTERNAL_TOKEN;

@Injectable()
export class CatalogStockAdapter implements ProductStockPort {
  async find(productoId: string): Promise<CatalogProduct> {
    const product = await this.send(`/products/${encodeURIComponent(productoId)}`);
    if (!product) throw new ProductStockError('El producto ya no está disponible.');
    return product;
  }

  async decreaseStock(productoId: string, cantidad: number): Promise<CatalogProduct> {
    const product = await this.send(
      `/products/${encodeURIComponent(productoId)}/stock`,
      { cantidad },
    );
    if (!product) throw new ProductStockError('El producto ya no está disponible.');
    return product;
  }

  async restoreStock(productoId: string, cantidad: number, referencia?: string): Promise<void> {
    await this.send(
      `/products/${encodeURIComponent(productoId)}/stock/restore`,
      { cantidad, referencia },
    );
  }

  private async send(path: string, stock?: { cantidad: number; referencia?: string }): Promise<CatalogProduct | null> {
    let response: Awaited<ReturnType<typeof fetch>>;

    try {
      response = await fetch(`${CATALOG_SERVICE_URL}${path}`, {
        method: stock ? 'PATCH' : 'GET',
        headers: {
          'Content-Type': 'application/json',
          // Llamada interna entre servicios: el catálogo solo la acepta con este token.
          ...(INTERNAL_TOKEN ? { 'x-internal-token': INTERNAL_TOKEN } : {}),
        },
        body: stock ? JSON.stringify(stock) : undefined,
        signal: AbortSignal.timeout(TIMEOUT_MS),
      });
    } catch (error) {
      throw new CatalogUnavailableError(
        `No fue posible comunicarse con Catalog Service: ${String(error)}`,
      );
    }

    if (response.ok) return response.json() as Promise<CatalogProduct>;
    if (response.status === 404) {
      await response.body?.cancel();
      return null;
    }

    const detalle = await this.readErrorMessage(response, response.status);

    if (response.status >= 500) {
      throw new CatalogUnavailableError(detalle);
    }

    throw new ProductStockError(detalle);
  }

  private async readErrorMessage(
    response: Awaited<ReturnType<typeof fetch>>,
    status: number,
  ): Promise<string> {
    try {
      const body = (await response.json()) as { message?: string | string[] };
      const message = Array.isArray(body.message)
        ? body.message.join(', ')
        : body.message;

      return message || `Catalog Service respondió HTTP ${status}.`;
    } catch {
      return `Catalog Service respondió HTTP ${status}.`;
    }
  }
}
