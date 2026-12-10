import type { UserRepository } from '../../domain/ports/repositories/user.repository.js';

export class FindUserByIdUseCase {
  constructor(private readonly userRepository: UserRepository) {}

  async execute(id: string) {
    const user = await this.userRepository.findById(id);

    if (!user) {
      throw new Error('Usuario no encontrado.');
    }

    return user;
  }
}
