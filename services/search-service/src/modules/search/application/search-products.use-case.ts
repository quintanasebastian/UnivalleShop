import { InvalidPriceRangeError } from '../domain/search.js';
import type { ProductSource, SearchIndex, SearchQuery } from '../domain/search.js';

export class SearchProducts {
  private freshUntil = 0;
  private refreshing?: Promise<void>;

  constructor(
    private readonly source: ProductSource,
    private readonly index: SearchIndex,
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
