import { AggregateRoot } from './aggregate-root.js';

export interface RecommendableProduct {
  id: string;
  nombre: string;
  categoria: string;
  imagen: string;
  precio: number;
  stock: number;
  estado: boolean;
  createdAt: string;
}

export interface ActivityOrderItem {
  productoId: string;
  cantidad: number;
}

export interface ActivityOrder {
  id: string;
  estado: string;
  items: ActivityOrderItem[];
}

export interface ActivityCart {
  id: string;
  usuarioId: string;
  items: ActivityOrderItem[];
  estado: string;
}

export interface PurchaseProfileData {
  orderIds: string[];
  cartSignature: string;
  quantities: Record<string, number>;
  cartQuantities: Record<string, number>;
}

const OBJECT_ID_REGEX = /^[a-f0-9]{24}$/i;

function buildCartQuantities(cart: ActivityCart | null): Record<string, number> {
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

function shuffle<T>(items: readonly T[], randomFn: () => number): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(randomFn() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/**
 * Aggregate Root del perfil de compras y afinidad de categorías del usuario.
 * Encapsula la instantánea de pedidos/carrito y la generación de recomendaciones.
 */
export class PurchaseProfile extends AggregateRoot {
  private constructor(
    public readonly orderIds: string[],
    public readonly cartSignature: string,
    public readonly quantities: Record<string, number>,
    public readonly cartQuantities: Record<string, number>,
  ) {
    super();
  }

  static restore(data: PurchaseProfileData): PurchaseProfile {
    return new PurchaseProfile(
      [...data.orderIds],
      data.cartSignature,
      { ...data.quantities },
      { ...data.cartQuantities },
    );
  }

  static fromActivity(orders: ActivityOrder[], cart: ActivityCart | null): PurchaseProfile {
    const confirmed = orders.filter((order) => order.estado === 'confirmado');
    const orderIds = confirmed.map((order) => order.id).sort();
    const cartQuantities = buildCartQuantities(cart);
    const cartSignature = buildCartSignature(cartQuantities);

    const quantities: Record<string, number> = {};
    for (const order of confirmed) {
      for (const { productoId, cantidad } of order.items) {
        if (!OBJECT_ID_REGEX.test(productoId)) continue;
        quantities[productoId] = (quantities[productoId] ?? 0) + cantidad;
      }
    }

    return new PurchaseProfile(orderIds, cartSignature, quantities, cartQuantities);
  }

  matchesSnapshot(other: PurchaseProfile): boolean {
    return (
      this.cartSignature === other.cartSignature &&
      this.orderIds.length === other.orderIds.length &&
      other.orderIds.every((id, index) => id === this.orderIds[index])
    );
  }

  hasActivity(): boolean {
    return this.orderIds.length > 0 || this.cartSignature.length > 0;
  }

  toData(): PurchaseProfileData {
    return {
      orderIds: [...this.orderIds],
      cartSignature: this.cartSignature,
      quantities: { ...this.quantities },
      cartQuantities: { ...this.cartQuantities },
    };
  }

  recommendProducts(
    products: RecommendableProduct[],
    limit = 4,
    randomFn: () => number = Math.random,
  ): RecommendableProduct[] {
    const available = products.filter((product) => product.estado !== false && product.stock > 0);
    if (available.length === 0) return [];

    const categoryWeight = new Map<string, number>();
    const purchasedIds = new Set<string>();
    const inCartIds = new Set<string>();

    for (const product of products) {
      const boughtQty = this.quantities[product.id] ?? 0;
      const cartQty = this.cartQuantities[product.id] ?? 0;

      if (boughtQty > 0) {
        purchasedIds.add(product.id);
        categoryWeight.set(product.categoria, (categoryWeight.get(product.categoria) ?? 0) + boughtQty * 2);
      }

      if (cartQty > 0) {
        inCartIds.add(product.id);
        categoryWeight.set(product.categoria, (categoryWeight.get(product.categoria) ?? 0) + cartQty * 3);
      }
    }

    // Usuario nuevo sin historial de compras ni productos en el carrito: recomendaciones aleatorias.
    if (categoryWeight.size === 0) {
      return shuffle(available, randomFn).slice(0, limit);
    }

    const scoreOf = (product: RecommendableProduct) => categoryWeight.get(product.categoria) ?? 0;

    // Desempate aleatorio entre productos con el mismo peso de categoría para mantener variedad.
    const rankPool = (pool: RecommendableProduct[]): RecommendableProduct[] =>
      shuffle(pool, randomFn).sort((left, right) => scoreOf(right) - scoreOf(left));

    // 1. Productos disponibles que no están en el carrito ni han sido comprados aún.
    const freshPool = rankPool(
      available.filter((product) => !inCartIds.has(product.id) && !purchasedIds.has(product.id)),
    );
    if (freshPool.length >= limit) {
      return freshPool.slice(0, limit);
    }

    const chosen = [...freshPool];
    const chosenIds = new Set(chosen.map((product) => product.id));

    // 2. Si faltan para completar el cupo, incluir productos no presentes en el carrito (p. ej. recompras afines).
    for (const candidate of rankPool(
      available.filter((product) => !inCartIds.has(product.id) && !chosenIds.has(product.id)),
    )) {
      if (chosen.length >= limit) break;
      chosen.push(candidate);
      chosenIds.add(candidate.id);
    }

    // 3. Último respaldo si casi todo el catálogo está en el carrito.
    for (const candidate of rankPool(available.filter((product) => !chosenIds.has(product.id)))) {
      if (chosen.length >= limit) break;
      chosen.push(candidate);
      chosenIds.add(candidate.id);
    }

    return chosen;
  }
}

export { PurchaseProfile as PurchaseProfileAggregate };
