export const categories = ['tecnologia', 'libros', 'papeleria', 'ropa', 'accesorios', 'hogar', 'otros'];
export const sortOptions = ['recientes', 'menor', 'mayor', 'nombre'] as const;
export type Sort = typeof sortOptions[number];

export interface Product {
  id: string;
  nombre: string;
  descripcion: string;
  categoria: string;
  precio: number;
  stock: number;
  imagen: string;
  estado?: boolean;
  createdAt?: string;
}

export interface SearchQuery {
  q?: string;
  categoria?: string;
  minimo?: number;
  maximo?: number;
  disponibles?: boolean;
  orden?: Sort;
}

export interface ProductSource {
  products(): Promise<Product[]>;
}

export interface SearchIndex {
  replace(products: Product[]): Promise<void>;
  find(query: SearchQuery): Promise<Product[]>;
}

export function normalizeSearch(text: string) {
  return text.normalize('NFD').replace(/\p{M}/gu, '').toLocaleLowerCase('es').trim();
}

export const PRODUCT_SOURCE = Symbol('PRODUCT_SOURCE');
export const SEARCH_INDEX = Symbol('SEARCH_INDEX');

export class InvalidPriceRangeError extends Error {}
export class CatalogUnavailableError extends Error {}
