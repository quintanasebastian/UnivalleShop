import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Schema } from 'mongoose';
import type { Model } from 'mongoose';
import { normalizeSearch } from '../domain/search.js';
import type { Product, SearchIndex, SearchQuery, Sort } from '../domain/search.js';

interface IndexedProduct {
  productId: string;
  text: string;
  product: Product;
}

export const indexSchema = new Schema<IndexedProduct>({
  productId: { type: String, required: true, unique: true },
  text: { type: String, required: true },
  product: { type: Schema.Types.Mixed, required: true },
});
indexSchema.index({ 'product.categoria': 1, 'product.precio': 1 });

@Injectable()
export class MongoSearchIndex implements SearchIndex {
  constructor(@InjectModel('IndexedProduct') private readonly model: Model<IndexedProduct>) {}

  async onModuleInit() {
    await this.model.init();
  }

  async replace(products: Product[]) {
    if (products.length > 0) {
      await this.model.bulkWrite(products.map((product) => ({
        updateOne: {
          filter: { productId: product.id },
          update: { $set: { product, text: normalizeSearch(product.nombre + ' ' + (product.descripcion ?? '')) } },
          upsert: true,
        },
      })));
    }
    await this.model.deleteMany({ productId: { $nin: products.map((product) => product.id) } });
  }

  async find(query: SearchQuery) {
    const filter: Record<string, unknown> = {};
    if (query.categoria) filter['product.categoria'] = query.categoria;
    const term = normalizeSearch(query.q ?? '');
    if (term) filter.text = { $regex: term.replace(/[.*+?^{}$()|[\]\\]/g, '\\$&') };
    if (query.disponibles) filter['product.stock'] = { $gt: 0 };
    const price: { $gte?: number; $lte?: number } = {};
    if (query.minimo !== undefined) price.$gte = query.minimo;
    if (query.maximo !== undefined) price.$lte = query.maximo;
    if (Object.keys(price).length) filter['product.precio'] = price;

    const sort: Record<Sort, string> = {
      recientes: '-product.createdAt', menor: 'product.precio', mayor: '-product.precio', nombre: 'product.nombre',
    };
    const rows = await this.model.find(filter)
      .sort(sort[query.orden ?? 'recientes'] + ' productId')
      .collation({ locale: 'es' }).lean().exec();
    return rows.map(({ product }) => product);
  }
}
