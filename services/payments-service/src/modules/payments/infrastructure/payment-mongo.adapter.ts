import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Schema } from 'mongoose';
import type { Model } from 'mongoose';
import {
  PAYMENT_METHODS,
  PAYMENT_RESULTS,
  PAYMENT_STATUSES,
  buildPaymentReference,
} from '../domain/payment.js';
import type {
  CreatePaymentIntentInput,
  Payment,
  PaymentRepository,
  ProcessPaymentInput,
} from '../domain/payment.js';

export const paymentSchema = new Schema<Payment>(
  {
    pedidoId: { type: String, required: true, unique: true },
    montoCentavos: { type: Number, required: true },
    estado: { type: String, required: true, enum: PAYMENT_STATUSES, default: 'pendiente' },
    resultado: { type: String, required: false, enum: PAYMENT_RESULTS },
    metodo: { type: String, required: true, enum: PAYMENT_METHODS, default: 'simulado' },
    referencia: { type: String, required: true },
    detalle: { type: String, required: false },
  },
  { timestamps: true },
);

const PUBLIC_PROJECTION = 'pedidoId montoCentavos estado resultado metodo referencia detalle -_id';

function normalizePayment(raw: Payment): Payment {
  const estado = raw.estado ?? raw.resultado ?? 'pendiente';
  return {
    pedidoId: raw.pedidoId,
    montoCentavos: raw.montoCentavos,
    estado,
    resultado: raw.resultado ?? (estado === 'pendiente' ? undefined : estado),
    metodo: raw.metodo ?? 'simulado',
    referencia: raw.referencia ?? buildPaymentReference(raw.pedidoId),
    ...(raw.detalle ? { detalle: raw.detalle } : {}),
  };
}

@Injectable()
export class MongoPaymentRepository implements PaymentRepository {
  constructor(@InjectModel('Payment') private readonly model: Model<Payment>) {}

  async onModuleInit() {
    await this.model.init();
  }

  async findByOrderId(pedidoId: string): Promise<Payment | null> {
    const found = await this.model.findOne({ pedidoId }).select(PUBLIC_PROJECTION).lean().exec();
    return found ? normalizePayment(found) : null;
  }

  async createIntent(input: CreatePaymentIntentInput): Promise<Payment> {
    const newDoc: Payment = {
      pedidoId: input.pedidoId,
      montoCentavos: input.montoCentavos,
      estado: 'pendiente',
      metodo: input.metodo ?? 'simulado',
      referencia: input.referencia,
    };

    try {
      const created = await this.model
        .findOneAndUpdate(
          { pedidoId: input.pedidoId },
          { $setOnInsert: newDoc },
          { upsert: true, returnDocument: 'after' },
        )
        .select(PUBLIC_PROJECTION)
        .lean()
        .orFail()
        .exec();
      return normalizePayment(created);
    } catch (error) {
      if (error instanceof Error && 'code' in error && error.code === 11000) {
        const existing = await this.model
          .findOne({ pedidoId: input.pedidoId })
          .select(PUBLIC_PROJECTION)
          .lean()
          .orFail()
          .exec();
        return normalizePayment(existing);
      }
      throw error;
    }
  }

  async finalizeOnce(input: ProcessPaymentInput): Promise<Payment> {
    const metodo = input.metodo ?? 'simulado';

    // Si existe un intento pendiente con el mismo importe, se actualiza atómicamente al resultado final.
    const transitioned = await this.model
      .findOneAndUpdate(
        {
          pedidoId: input.pedidoId,
          montoCentavos: input.montoCentavos,
          estado: 'pendiente',
        },
        {
          $set: {
            estado: input.resultado,
            resultado: input.resultado,
            metodo,
            ...(input.detalle ? { detalle: input.detalle } : {}),
          },
        },
        { returnDocument: 'after' },
      )
      .select(PUBLIC_PROJECTION)
      .lean()
      .exec();

    if (transitioned) {
      return normalizePayment(transitioned);
    }

    const newDoc: Payment = {
      pedidoId: input.pedidoId,
      montoCentavos: input.montoCentavos,
      estado: input.resultado,
      resultado: input.resultado,
      metodo,
      referencia: input.referencia,
      ...(input.detalle ? { detalle: input.detalle } : {}),
    };

    try {
      const recorded = await this.model
        .findOneAndUpdate(
          { pedidoId: input.pedidoId },
          { $setOnInsert: newDoc },
          { upsert: true, returnDocument: 'after' },
        )
        .select(PUBLIC_PROJECTION)
        .lean()
        .orFail()
        .exec();
      return normalizePayment(recorded);
    } catch (error) {
      if (error instanceof Error && 'code' in error && error.code === 11000) {
        const existing = await this.model
          .findOne({ pedidoId: input.pedidoId })
          .select(PUBLIC_PROJECTION)
          .lean()
          .orFail()
          .exec();
        return normalizePayment(existing);
      }
      throw error;
    }
  }
}
