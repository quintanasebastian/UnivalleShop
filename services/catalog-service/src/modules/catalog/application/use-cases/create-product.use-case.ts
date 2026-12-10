import {
  Product,
  ProductAlreadyExistsError,
  ProductCategory,
} from '../../domain/aggregates/product.aggregate.js';
import type { ProductRepository } from '../../domain/ports/repositories/product.repository.js';

export interface CreateProductInput {
  nombre: string;
  descripcion: string;
  precio: number;
  stock: number;
  categoria: ProductCategory;
  imagen: string;
}

export class CreateProductUseCase {
  constructor(private readonly productRepository: ProductRepository) {}

  async execute(input: CreateProductInput): Promise<Product> {
    const nombre = input.nombre.trim();

    const existingProduct = await this.productRepository.findByName(nombre);

    if (existingProduct) {
      throw new ProductAlreadyExistsError(
        `Ya existe un producto con el nombre "${nombre}".`,
      );
    }

    const now = new Date();

    const product = Product.create({
      id: '',
      nombre,
      descripcion: input.descripcion,
      precio: input.precio,
      stock: input.stock,
      categoria: input.categoria,
      imagen: input.imagen,
      estado: true,
      createdAt: now,
      updatedAt: now,
    });

    return this.productRepository.save(product);
  }
}
