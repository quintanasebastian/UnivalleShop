import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { RecommendationsModule } from './modules/recommendations/recommendations.module.js';

@Module({
  imports: [
    MongooseModule.forRoot(process.env.MONGODB_URI ?? 'mongodb://localhost:27022/univalle_shop_recommendations'),
    RecommendationsModule,
  ],
})
export class AppModule {}
