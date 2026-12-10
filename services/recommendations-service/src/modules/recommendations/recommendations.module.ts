import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { GetRecommendations } from './application/get-recommendations.use-case.js';
import {
  CART_SOURCE,
  CATALOG_SOURCE,
  ORDER_HISTORY,
  PURCHASE_PROFILES,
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
    GetRecommendations,
    { provide: CATALOG_SOURCE, useClass: CatalogHttpAdapter },
    { provide: ORDER_HISTORY, useClass: OrderHistoryHttpAdapter },
    { provide: CART_SOURCE, useClass: CartHttpAdapter },
    { provide: PURCHASE_PROFILES, useClass: MongoPurchaseProfiles },
  ],
})
export class RecommendationsModule {}
