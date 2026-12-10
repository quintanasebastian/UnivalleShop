import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';

import {
  ProductSchema,
  ProductMongoSchema,
} from './infrastructure/schemas/product.schema.js';

import { ProductMongoRepositoryAdapter } from './infrastructure/adapters/product-mongo.repository.adapter.js';

import { PRODUCT_REPOSITORY } from './domain/ports/repositories/product.repository.js';
import type { ProductRepository } from './domain/ports/repositories/product.repository.js';

import { CreateProductUseCase } from './application/use-cases/create-product.use-case.js';
import { DecreaseProductStockUseCase } from './application/use-cases/decrease-product-stock.use-case.js';
import { FindAllProductsUseCase } from './application/use-cases/find-all-products.use-case.js';
import { FindProductByIdUseCase } from './application/use-cases/find-product-by-id.use-case.js';
import { RestoreProductStockUseCase } from './application/use-cases/restore-product-stock.use-case.js';
import { UpdateProductUseCase } from './application/use-cases/update-product.use-case.js';
import { DeleteProductUseCase } from './application/use-cases/delete-product.use-case.js';

import { InitialCatalogLoader } from './infrastructure/seed/initial-catalog.loader.js';
import { ProductsController } from './presentation/controllers/products.controller.js';

@Module({
  imports: [
    MongooseModule.forFeature([
      {
        name: ProductSchema.name,
        schema: ProductMongoSchema,
      },
    ]),
  ],

  controllers: [ProductsController],

  providers: [
    {
      provide: PRODUCT_REPOSITORY,
      useClass: ProductMongoRepositoryAdapter,
    },

    {
      provide: CreateProductUseCase,
      useFactory: (productRepository: ProductRepository) =>
        new CreateProductUseCase(productRepository),
      inject: [PRODUCT_REPOSITORY],
    },
    {
      provide: FindAllProductsUseCase,
      useFactory: (productRepository: ProductRepository) =>
        new FindAllProductsUseCase(productRepository),
      inject: [PRODUCT_REPOSITORY],
    },
    {
      provide: FindProductByIdUseCase,
      useFactory: (productRepository: ProductRepository) =>
        new FindProductByIdUseCase(productRepository),
      inject: [PRODUCT_REPOSITORY],
    },
    {
      provide: UpdateProductUseCase,
      useFactory: (productRepository: ProductRepository) =>
        new UpdateProductUseCase(productRepository),
      inject: [PRODUCT_REPOSITORY],
    },
    {
      provide: DeleteProductUseCase,
      useFactory: (productRepository: ProductRepository) =>
        new DeleteProductUseCase(productRepository),
      inject: [PRODUCT_REPOSITORY],
    },
    {
      provide: DecreaseProductStockUseCase,
      useFactory: (productRepository: ProductRepository) =>
        new DecreaseProductStockUseCase(productRepository),
      inject: [PRODUCT_REPOSITORY],
    },
    {
      provide: RestoreProductStockUseCase,
      useFactory: (productRepository: ProductRepository) =>
        new RestoreProductStockUseCase(productRepository),
      inject: [PRODUCT_REPOSITORY],
    },
    InitialCatalogLoader,
  ],

  exports: [PRODUCT_REPOSITORY],
})
export class CatalogModule {}
