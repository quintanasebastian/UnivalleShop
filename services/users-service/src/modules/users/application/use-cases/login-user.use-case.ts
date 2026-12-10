import { User } from '../../domain/aggregates/user.aggregate.js';
import type { UserRepository } from '../../domain/ports/repositories/user.repository.js';
import type { PasswordHasherPort } from '../../domain/ports/security/password-hasher.port.js';

export interface LoginUserInput {
  correo: string;
  password: string;
}

export class LoginUserUseCase {
  constructor(
    private readonly userRepository: UserRepository,
    private readonly passwordHasher: PasswordHasherPort,
  ) {}

  async execute(input: LoginUserInput): Promise<User> {
    const correo = input.correo.trim().toLowerCase();
    const user = await this.userRepository.findByEmail(correo);

    if (!user || !user.estado) {
      throw new Error('Correo o contraseña incorrectos.');
    }

    const validPassword = await this.passwordHasher.compare(
      input.password,
      user.passwordHash,
    );

    if (!validPassword) {
      throw new Error('Correo o contraseña incorrectos.');
    }

    return user;
  }
}
