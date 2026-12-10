import { Logger, Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { GetRecommendations } from './application/get-recommendations.use-case.js';
import {
  CART_SOURCE,
  CATALOG_SOURCE,
  LOGGER_PORT,
  ORDER_HISTORY,
  PURCHASE_PROFILES,
} from './domain/recommendations.js';
import type {
  CartSource,
  CatalogSource,
  LoggerPort,
  OrderHistory,
  PurchaseProfiles,
} from './domain/recommendations.js';
import {
  CartHttpAdapter,
  CatalogHttpAdapter,
  OrderHistoryHttpAdapter,
} from './infrastructure/recommendation-sources-http.adapter.js';
import {
  MongoPurchaseProfiles,
  purchaseProfileSchema,
} from './infrastructure/purchase-profile-mongo.adapter.js';
import { RecommendationsController } from './presentation/recommendations.controller.js';

@Module({
  imports: [MongooseModule.forFeature([{ name: 'PurchaseProfile', schema: purchaseProfileSchema }])],
  controllers: [RecommendationsController],
  providers: [
    { provide: CATALOG_SOURCE, useClass: CatalogHttpAdapter },
    { provide: ORDER_HISTORY, useClass: OrderHistoryHttpAdapter },
    { provide: CART_SOURCE, useClass: CartHttpAdapter },
    { provide: PURCHASE_PROFILES, useClass: MongoPurchaseProfiles },
    { provide: LOGGER_PORT, useFactory: () => new Logger(GetRecommendations.name) },
    {
      provide: GetRecommendations,
      useFactory: (
        catalog: CatalogSource,
        history: OrderHistory,
        cartSource: CartSource,
        profiles: PurchaseProfiles,
        logger: LoggerPort,
      ) => new GetRecommendations(catalog, history, cartSource, profiles, logger),
      inject: [CATALOG_SOURCE, ORDER_HISTORY, CART_SOURCE, PURCHASE_PROFILES, LOGGER_PORT],
    },
  ],
})
export class RecommendationsModule {}
