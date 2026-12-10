import type { UserRepository } from '../../domain/ports/repositories/user.repository.js';

export class FindAllUsersUseCase {
  constructor(private readonly userRepository: UserRepository) {}

  async execute() {
    return this.userRepository.findAll();
  }
}
