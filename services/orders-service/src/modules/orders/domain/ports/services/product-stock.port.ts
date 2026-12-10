/**
 * Puerto de dominio para reservar/devolver stock en Catalog Service.
 * Orders solo conoce este contrato: la comunicación HTTP vive en el adaptador.
 */
export interface CatalogProduct {
  nombre: string;
  precio: number;
  estado: boolean;
  imagen?: string;
}

export interface ProductStockPort {
  find(productoId: string): Promise<CatalogProduct>;
  decreaseStock(productoId: string, cantidad: number): Promise<CatalogProduct>;

  restoreStock(productoId: string, cantidad: number, referencia?: string): Promise<void>;
}

export const PRODUCT_STOCK_PORT = Symbol('PRODUCT_STOCK_PORT');
