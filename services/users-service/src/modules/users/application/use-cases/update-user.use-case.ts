import type { UpdateUserData } from '../../domain/aggregates/user.aggregate.js';
import type { UserRepository } from '../../domain/ports/repositories/user.repository.js';

export class UpdateUserUseCase {
  constructor(private readonly userRepository: UserRepository) {}

  async execute(id: string, data: UpdateUserData) {
    const user = await this.userRepository.findById(id);

    if (!user) {
      throw new Error('Usuario no encontrado.');
    }

    user.updateProfile(data);

    return this.userRepository.save(user);
  }
}
