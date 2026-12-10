import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { GetPaymentByOrder } from './application/get-payment-by-order.use-case.js';
import { InitiatePayment } from './application/initiate-payment.use-case.js';
import { RecordTestPayment } from './application/record-test-payment.use-case.js';
import { PAYMENT_REPOSITORY } from './domain/payment.js';
import { MongoPaymentRepository, paymentSchema } from './infrastructure/payment-mongo.adapter.js';
import { PaymentsController } from './presentation/payments.controller.js';

@Module({
  imports: [MongooseModule.forFeature([{ name: 'Payment', schema: paymentSchema }])],
  controllers: [PaymentsController],
  providers: [
    RecordTestPayment,
    InitiatePayment,
    GetPaymentByOrder,
    { provide: PAYMENT_REPOSITORY, useClass: MongoPaymentRepository },
  ],
})
export class PaymentsModule {}
