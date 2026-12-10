import { Inject, Injectable, Logger } from '@nestjs/common';
import {
  CART_SOURCE,
  CATALOG_SOURCE,
  ORDER_HISTORY,
  PURCHASE_PROFILES,
  recommend,
} from '../domain/recommendations.js';
import type {
  Cart,
  CartSource,
  CatalogSource,
  Order,
  OrderHistory,
  PurchaseProfile,
  PurchaseProfiles,
} from '../domain/recommendations.js';

const OBJECT_ID_REGEX = /^[a-f0-9]{24}$/i;

function buildCartQuantities(cart: Cart | null): Record<string, number> {
  const cartQuantities: Record<string, number> = {};
  if (!cart?.items) return cartQuantities;
  for (const item of cart.items) {
    if (!OBJECT_ID_REGEX.test(item.productoId)) continue;
    cartQuantities[item.productoId] = (cartQuantities[item.productoId] ?? 0) + item.cantidad;
  }
  return cartQuantities;
}

function buildCartSignature(cartQuantities: Record<string, number>): string {
  return Object.entries(cartQuantities)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([id, qty]) => `${id}:${qty}`)
    .join('|');
}

@Injectable()
export class GetRecommendations {
  private readonly logger = new Logger(GetRecommendations.name);

  constructor(
    @Inject(CATALOG_SOURCE) private readonly catalog: CatalogSource,
    @Inject(ORDER_HISTORY) private readonly history: OrderHistory,
    @Inject(CART_SOURCE) private readonly cartSource: CartSource,
    @Inject(PURCHASE_PROFILES) private readonly profiles: PurchaseProfiles,
  ) {}

  private async safeOrders(userId: string): Promise<Order[]> {
    try {
      return await this.history.orders(userId);
    } catch (error) {
      this.logger.warn(
        `No se pudo consultar el historial de pedidos para ${userId}: ${error instanceof Error ? error.message : String(error)}`,
      );
      return [];
    }
  }

  private async safeCart(userId: string): Promise<Cart | null> {
    try {
      return await this.cartSource.cart(userId);
    } catch (error) {
      this.logger.warn(
        `No se pudo consultar el carrito para ${userId}: ${error instanceof Error ? error.message : String(error)}`,
      );
      return null;
    }
  }

  async execute(userId: string) {
    const [products, orders, cart, saved] = await Promise.all([
      this.catalog.products(),
      this.safeOrders(userId),
      this.safeCart(userId),
      this.profiles.find(userId),
    ]);

    const confirmed = orders.filter((order) => order.estado === 'confirmado');
    const orderIds = confirmed.map((order) => order.id).sort();
    const cartQuantities = buildCartQuantities(cart);
    const cartSignature = buildCartSignature(cartQuantities);

    if (
      saved &&
      saved.cartSignature === cartSignature &&
      saved.orderIds.length === orderIds.length &&
      orderIds.every((id, index) => id === saved.orderIds[index])
    ) {
      return recommend(products, saved);
    }

    const quantities: Record<string, number> = {};
    for (const order of confirmed) {
      for (const { productoId, cantidad } of order.items) {
        if (!OBJECT_ID_REGEX.test(productoId)) continue;
        quantities[productoId] = (quantities[productoId] ?? 0) + cantidad;
      }
    }

    const profile: PurchaseProfile = {
      orderIds,
      cartSignature,
      quantities,
      cartQuantities,
    };

    if (orderIds.length > 0 || cartSignature.length > 0 || saved) {
      await this.profiles.save(userId, profile);
    }

    return recommend(products, profile);
  }
}
