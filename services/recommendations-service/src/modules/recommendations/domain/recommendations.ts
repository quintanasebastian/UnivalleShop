import {
  PurchaseProfile,
  PurchaseProfileAggregate,
} from './aggregates/purchase-profile.aggregate.js';
import type {
  ActivityCart,
  ActivityOrder,
  ActivityOrderItem,
  PurchaseProfileData,
  RecommendableProduct,
} from './aggregates/purchase-profile.aggregate.js';

export type Product = RecommendableProduct;
export type OrderItemSummary = ActivityOrderItem;
export type Order = ActivityOrder;
export type Cart = ActivityCart;
export { PurchaseProfile, PurchaseProfileAggregate };
export type { PurchaseProfileData };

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

export interface LoggerPort {
  warn(message: string): void;
}

export const CATALOG_SOURCE = Symbol('CATALOG_SOURCE');
export const ORDER_HISTORY = Symbol('ORDER_HISTORY');
export const CART_SOURCE = Symbol('CART_SOURCE');
export const PURCHASE_PROFILES = Symbol('PURCHASE_PROFILES');
export const LOGGER_PORT = Symbol('LOGGER_PORT');

export class RecommendationSourceUnavailableError extends Error {}

export function recommend(
  products: Product[],
  profile: PurchaseProfile | PurchaseProfileData,
  limit = 4,
  randomFn: () => number = Math.random,
): Product[] {
  const aggregate =
    profile instanceof PurchaseProfile ? profile : PurchaseProfile.restore(profile);
  return aggregate.recommendProducts(products, limit, randomFn);
}
