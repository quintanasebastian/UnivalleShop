import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import type { HydratedDocument } from 'mongoose';

import { PRODUCT_CATEGORIES } from '../../domain/aggregates/product.aggregate.js';
import type { ProductCategory } from '../../domain/aggregates/product.aggregate.js';

export type ProductMongoDocument = HydratedDocument<ProductSchema>;

@Schema({
  timestamps: true,
  collection: 'products',
})
export class ProductSchema {
  @Prop({ required: true, trim: true, maxlength: 120 })
  nombre!: string;

  @Prop({ required: true, trim: true, maxlength: 1000 })
  descripcion!: string;

  @Prop({ required: true, min: 0 })
  precio!: number;

  @Prop({ required: true, min: 0 })
  stock!: number;

  @Prop({ required: true, enum: PRODUCT_CATEGORIES })
  categoria!: ProductCategory;

  @Prop({ required: true, trim: true, maxlength: 2048 })
  imagen!: string;

  @Prop({ default: true })
  estado!: boolean;

  @Prop({ type: [String], default: [] })
  restituciones!: string[];

  createdAt!: Date;
  updatedAt!: Date;
}

export const ProductMongoSchema = SchemaFactory.createForClass(ProductSchema);
export const PRODUCT_NAME_COLLATION = { locale: 'es', strength: 2 } as const;

ProductMongoSchema.index(
  { nombre: 1 },
  {
    unique: true,
    collation: PRODUCT_NAME_COLLATION,
  },
);
