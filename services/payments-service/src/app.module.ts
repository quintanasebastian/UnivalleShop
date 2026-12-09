import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { PaymentsModule } from './modules/payments/payments.module.js';

@Module({
  imports: [
    MongooseModule.forRoot(process.env.MONGODB_URI ?? 'mongodb://localhost:27020/univalle_shop_payments'),
    PaymentsModule,
  ],
})
export class AppModule {}
