import { Inject, Injectable } from '@nestjs/common';
import { InvalidPriceRangeError, PRODUCT_SOURCE, SEARCH_INDEX } from '../domain/search.js';
import type { ProductSource, SearchIndex, SearchQuery } from '../domain/search.js';

@Injectable()
export class SearchProducts {
  private freshUntil = 0;
  private refreshing?: Promise<void>;

  constructor(
    @Inject(PRODUCT_SOURCE) private readonly source: ProductSource,
    @Inject(SEARCH_INDEX) private readonly index: SearchIndex,
  ) {}

  async execute(query: SearchQuery) {
    if (query.minimo !== undefined && query.maximo !== undefined && query.minimo > query.maximo) {
      throw new InvalidPriceRangeError('El precio mínimo supera el máximo.');
    }
    if (Date.now() >= this.freshUntil) {
      this.refreshing ??= this.source.products()
        .then((products) => this.index.replace(products.filter((product) => product.estado !== false)))
        .then(() => { this.freshUntil = Date.now() + 2000; })
        .finally(() => { this.refreshing = undefined; });
      await this.refreshing;
    }
    return this.index.find(query);
  }
}
