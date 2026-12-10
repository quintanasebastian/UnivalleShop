import { CartNotFoundError } from '../../domain/aggregates/cart.aggregate.js';
import type { CartRepository } from '../../domain/ports/repositories/cart.repository.js';

export interface UpdateCartItemInput {
  usuarioId: string;
  productoId: string;
  cantidad: number;
}

export class UpdateCartItemUseCase {
  constructor(private readonly cartRepository: CartRepository) {}

  async execute(input: UpdateCartItemInput) {
    const cart = await this.cartRepository.findActiveByUser(input.usuarioId);

    if (!cart) {
      throw new CartNotFoundError();
    }

    cart.updateQuantity(input.productoId, input.cantidad);

    return this.cartRepository.save(cart);
  }
}
