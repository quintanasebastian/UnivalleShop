import type { Product } from '../model/product.entity';

export interface ProductSearch {
  q: string;
  categoria: string;
  minimo?: number;
  maximo?: number;
  disponibles: boolean;
  orden: 'recientes' | 'menor' | 'mayor' | 'nombre';
}

export interface ProductRepository {
  getAll(filters: ProductSearch, signal?: AbortSignal): Promise<Product[]>;
  getById(id: string, signal?: AbortSignal): Promise<Product>;
}
