import { Inject, Injectable } from '@nestjs/common';
import { CATALOG_SOURCE, ORDER_HISTORY, PURCHASE_PROFILES, recommend } from '../domain/recommendations.js';
import type { CatalogSource, OrderHistory, PurchaseProfile, PurchaseProfiles } from '../domain/recommendations.js';

@Injectable()
export class GetRecommendations {
  constructor(
    @Inject(CATALOG_SOURCE) private readonly catalog: CatalogSource,
    @Inject(ORDER_HISTORY) private readonly history: OrderHistory,
    @Inject(PURCHASE_PROFILES) private readonly profiles: PurchaseProfiles,
  ) {}

  async execute(userId: string) {
    const [products, orders, saved] = await Promise.all([
      this.catalog.products(), this.history.orders(userId), this.profiles.find(userId),
    ]);
    const confirmed = orders.filter(order => order.estado === 'confirmado');
    const orderIds = confirmed.map(order => order.id).sort();
    if (saved && saved.orderIds.length === orderIds.length &&
        orderIds.every((id, index) => id === saved.orderIds[index])) {
      return recommend(products, saved);
    }

    const profile: PurchaseProfile = { orderIds, quantities: {} };
    for (const order of confirmed) {
      for (const { productoId, cantidad } of order.items) {
        if (!/^[a-f0-9]{24}$/i.test(productoId)) continue;
        profile.quantities[productoId] = (profile.quantities[productoId] ?? 0) + cantidad;
      }
    }
    if (orderIds.length || saved) await this.profiles.save(userId, profile);
    return recommend(products, profile);
  }
}
