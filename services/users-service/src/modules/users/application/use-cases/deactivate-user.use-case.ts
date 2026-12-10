import type { UserRepository } from '../../domain/ports/repositories/user.repository.js';

export class DeactivateUserUseCase {
  constructor(private readonly userRepository: UserRepository) {}

  async execute(id: string) {
    const user = await this.userRepository.findById(id);

    if (!user) {
      throw new Error('Usuario no encontrado.');
    }

    user.deactivate();

    return this.userRepository.save(user);
  }
}
