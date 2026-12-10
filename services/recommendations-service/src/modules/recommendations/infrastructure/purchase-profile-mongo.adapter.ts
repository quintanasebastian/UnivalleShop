import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Schema } from 'mongoose';
import type { Model } from 'mongoose';
import { PurchaseProfile } from '../domain/recommendations.js';
import type { PurchaseProfileData, PurchaseProfiles } from '../domain/recommendations.js';

interface StoredProfile extends PurchaseProfileData {
  _id: string;
  expiresAt: Date;
}

export const purchaseProfileSchema = new Schema<StoredProfile>({
  _id: { type: String, required: true },
  orderIds: { type: [String], required: true, default: [] },
  cartSignature: { type: String, required: false, default: '' },
  quantities: { type: Schema.Types.Mixed, required: true, default: {} },
  cartQuantities: { type: Schema.Types.Mixed, required: false, default: {} },
  expiresAt: { type: Date, required: true, expires: 0 },
});

@Injectable()
export class MongoPurchaseProfiles implements PurchaseProfiles {
  constructor(@InjectModel('PurchaseProfile') private readonly profiles: Model<StoredProfile>) {}

  async find(userId: string): Promise<PurchaseProfile | null> {
    const doc = await this.profiles
      .findOne({ _id: userId, expiresAt: { $gt: new Date() } })
      .select('orderIds cartSignature quantities cartQuantities')
      .lean()
      .exec();

    if (!doc) return null;

    return PurchaseProfile.restore({
      orderIds: doc.orderIds ?? [],
      cartSignature: doc.cartSignature ?? '',
      quantities: doc.quantities ?? {},
      cartQuantities: doc.cartQuantities ?? {},
    });
  }

  async save(userId: string, profile: PurchaseProfile): Promise<void> {
    const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000);
    await this.profiles
      .updateOne({ _id: userId }, { $set: { ...profile.toData(), expiresAt } }, { upsert: true })
      .exec();
  }
}
