export interface Product {
  id: string;
  nombre: string;
  categoria: string;
  imagen: string;
  precio: number;
  stock: number;
  estado: boolean;
  createdAt: string;
}

export interface OrderItemSummary {
  productoId: string;
  cantidad: number;
}

export interface Order {
  id: string;
  estado: string;
  items: OrderItemSummary[];
}

export interface Cart {
  id: string;
  usuarioId: string;
  items: OrderItemSummary[];
  estado: string;
}

export interface PurchaseProfile {
  orderIds: string[];
  cartSignature: string;
  quantities: Record<string, number>;
  cartQuantities: Record<string, number>;
}

export interface CatalogSource {
  products(): Promise<Product[]>;
}

export interface OrderHistory {
  orders(userId: string): Promise<Order[]>;
}

export interface CartSource {
  cart(userId: string): Promise<Cart | null>;
}

export interface PurchaseProfiles {
  find(userId: string): Promise<PurchaseProfile | null>;
  save(userId: string, profile: PurchaseProfile): Promise<void>;
}

export const CATALOG_SOURCE = Symbol('CATALOG_SOURCE');
export const ORDER_HISTORY = Symbol('ORDER_HISTORY');
export const CART_SOURCE = Symbol('CART_SOURCE');
export const PURCHASE_PROFILES = Symbol('PURCHASE_PROFILES');

export class RecommendationSourceUnavailableError extends Error {}

function shuffle<T>(items: readonly T[], randomFn: () => number): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(randomFn() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function recommend(
  products: Product[],
  profile: PurchaseProfile,
  limit = 4,
  randomFn: () => number = Math.random,
): Product[] {
  const available = products.filter((product) => product.estado !== false && product.stock > 0);
  if (available.length === 0) return [];

  const categoryWeight = new Map<string, number>();
  const purchasedIds = new Set<string>();
  const inCartIds = new Set<string>();

  for (const product of products) {
    const boughtQty = profile.quantities[product.id] ?? 0;
    const cartQty = profile.cartQuantities[product.id] ?? 0;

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

  const scoreOf = (product: Product) => categoryWeight.get(product.categoria) ?? 0;

  // Desempate aleatorio entre productos con el mismo peso de categoría para mantener variedad.
  const rankPool = (pool: Product[]): Product[] =>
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
