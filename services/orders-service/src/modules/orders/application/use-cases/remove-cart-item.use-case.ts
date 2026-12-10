import { CartNotFoundError } from '../../domain/aggregates/cart.aggregate.js';
import type { CartRepository } from '../../domain/ports/repositories/cart.repository.js';

export interface RemoveCartItemInput {
  usuarioId: string;
  productoId: string;
}

export class RemoveCartItemUseCase {
  constructor(private readonly cartRepository: CartRepository) {}

  async execute(input: RemoveCartItemInput) {
    const cart = await this.cartRepository.findActiveByUser(input.usuarioId);

    if (!cart) {
      throw new CartNotFoundError();
    }

    cart.removeItem(input.productoId);

    return this.cartRepository.save(cart);
  }
}
