import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Schema } from 'mongoose';
import type { Model } from 'mongoose';
import type { Payment, PaymentRepository } from '../domain/payment.js';

export const paymentSchema = new Schema<Payment>({
  pedidoId: { type: String, required: true, unique: true },
  montoCentavos: { type: Number, required: true },
  resultado: { type: String, required: true, enum: ['aprobado', 'rechazado'] },
}, { timestamps: true });

@Injectable()
export class MongoPaymentRepository implements PaymentRepository {
  constructor(@InjectModel('Payment') private readonly model: Model<Payment>) {}

  async onModuleInit() {
    await this.model.init();
  }

  async createOnce(payment: Payment) {
    try {
      return await this.model.findOneAndUpdate(
        { pedidoId: payment.pedidoId },
        { $setOnInsert: payment },
        { upsert: true, returnDocument: 'after' },
      ).select('pedidoId montoCentavos resultado -_id').lean().orFail().exec();
    } catch (error) {
      if (error instanceof Error && 'code' in error && error.code === 11000) {
        return await this.model.findOne({ pedidoId: payment.pedidoId })
          .select('pedidoId montoCentavos resultado -_id').lean().orFail().exec();
      }
      throw error;
    }
  }
}
