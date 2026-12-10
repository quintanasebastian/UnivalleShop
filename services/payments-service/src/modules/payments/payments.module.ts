import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { GetPaymentByOrder } from './application/get-payment-by-order.use-case.js';
import { InitiatePayment } from './application/initiate-payment.use-case.js';
import { RecordTestPayment } from './application/record-test-payment.use-case.js';
import { PAYMENT_REPOSITORY } from './domain/payment.js';
import type { PaymentRepository } from './domain/payment.js';
import { MongoPaymentRepository, paymentSchema } from './infrastructure/payment-mongo.adapter.js';
import { PaymentsController } from './presentation/payments.controller.js';

@Module({
  imports: [MongooseModule.forFeature([{ name: 'Payment', schema: paymentSchema }])],
  controllers: [PaymentsController],
  providers: [
    { provide: PAYMENT_REPOSITORY, useClass: MongoPaymentRepository },
    {
      provide: RecordTestPayment,
      useFactory: (repository: PaymentRepository) => new RecordTestPayment(repository),
      inject: [PAYMENT_REPOSITORY],
    },
    {
      provide: InitiatePayment,
      useFactory: (repository: PaymentRepository) => new InitiatePayment(repository),
      inject: [PAYMENT_REPOSITORY],
    },
    {
      provide: GetPaymentByOrder,
      useFactory: (repository: PaymentRepository) => new GetPaymentByOrder(repository),
      inject: [PAYMENT_REPOSITORY],
    },
  ],
})
export class PaymentsModule {}
