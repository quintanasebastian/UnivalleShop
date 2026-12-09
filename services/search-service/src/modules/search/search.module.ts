import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { SearchProducts } from './application/search-products.use-case.js';
import { PRODUCT_SOURCE, SEARCH_INDEX } from './domain/search.js';
import { CatalogSource } from './infrastructure/catalog-http.adapter.js';
import { indexSchema, MongoSearchIndex } from './infrastructure/search-mongo.adapter.js';
import { SearchController } from './presentation/search.controller.js';

@Module({
  imports: [MongooseModule.forFeature([{ name: 'IndexedProduct', schema: indexSchema }])],
  controllers: [SearchController],
  providers: [
    SearchProducts,
    { provide: PRODUCT_SOURCE, useClass: CatalogSource },
    { provide: SEARCH_INDEX, useClass: MongoSearchIndex },
  ],
})
export class SearchModule {}
