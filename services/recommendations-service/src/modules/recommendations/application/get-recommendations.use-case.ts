import { PurchaseProfile } from '../domain/recommendations.js';
import type {
  Cart,
  CartSource,
  CatalogSource,
  LoggerPort,
  Order,
  OrderHistory,
  PurchaseProfiles,
} from '../domain/recommendations.js';

export class GetRecommendations {
  constructor(
    private readonly catalog: CatalogSource,
    private readonly history: OrderHistory,
    private readonly cartSource: CartSource,
    private readonly profiles: PurchaseProfiles,
    private readonly logger: LoggerPort = console,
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

    const current = PurchaseProfile.fromActivity(orders, cart);

    if (saved && saved.matchesSnapshot(current)) {
      return saved.recommendProducts(products);
    }

    if (current.hasActivity() || saved) {
      await this.profiles.save(userId, current);
    }

    return current.recommendProducts(products);
  }
}
