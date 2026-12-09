import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Schema } from 'mongoose';
import type { Model } from 'mongoose';
import type { PurchaseProfile, PurchaseProfiles } from '../domain/recommendations.js';

interface StoredProfile extends PurchaseProfile {
  _id: string;
  expiresAt: Date;
}

export const purchaseProfileSchema = new Schema<StoredProfile>({
  _id: { type: String, required: true },
  orderIds: { type: [String], required: true },
  quantities: { type: Schema.Types.Mixed, required: true },
  expiresAt: { type: Date, required: true, expires: 0 },
});

@Injectable()
export class MongoPurchaseProfiles implements PurchaseProfiles {
  constructor(@InjectModel('PurchaseProfile') private readonly profiles: Model<StoredProfile>) {}

  async find(userId: string): Promise<PurchaseProfile | null> {
    return this.profiles.findOne({ _id: userId, expiresAt: { $gt: new Date() } })
      .select('orderIds quantities').lean().exec();
  }

  async save(userId: string, profile: PurchaseProfile): Promise<void> {
    const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000);
    await this.profiles.updateOne({ _id: userId }, { $set: { ...profile, expiresAt } }, { upsert: true }).exec();
  }
}
