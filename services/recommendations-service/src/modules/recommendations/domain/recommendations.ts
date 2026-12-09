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

export interface Order {
  id: string;
  estado: string;
  items: { productoId: string; cantidad: number }[];
}

export interface PurchaseProfile {
  orderIds: string[];
  quantities: Record<string, number>;
}

export interface CatalogSource {
  products(): Promise<Product[]>;
}

export interface OrderHistory {
  orders(userId: string): Promise<Order[]>;
}

export interface PurchaseProfiles {
  find(userId: string): Promise<PurchaseProfile | null>;
  save(userId: string, profile: PurchaseProfile): Promise<void>;
}

export const CATALOG_SOURCE = Symbol('CATALOG_SOURCE');
export const ORDER_HISTORY = Symbol('ORDER_HISTORY');
export const PURCHASE_PROFILES = Symbol('PURCHASE_PROFILES');

export class RecommendationSourceUnavailableError extends Error {}

export function recommend(products: Product[], profile: PurchaseProfile): Product[] {
  const categoryWeight = new Map<string, number>();
  for (const product of products) {
    const count = profile.quantities[product.id] ?? 0;
    if (count > 0) {
      categoryWeight.set(product.categoria, (categoryWeight.get(product.categoria) ?? 0) + count);
    }
  }

  const weight = (product: Product) => categoryWeight.get(product.categoria) ?? 0;
  return products
    .filter(product => product.estado && product.stock > 0 && !profile.quantities[product.id])
    .sort((left, right) => weight(right) - weight(left) ||
      Date.parse(right.createdAt) - Date.parse(left.createdAt) || left.id.localeCompare(right.id))
    .slice(0, 4);
}
