import {
  User,
  UserType,
} from '../../domain/aggregates/user.aggregate.js';
import { normalizeInstitutionalEmail } from '../../domain/value-objects/institutional-email.js';

import type { UserRepository } from '../../domain/ports/repositories/user.repository.js';
import type { PasswordHasherPort } from '../../domain/ports/security/password-hasher.port.js';

export interface CreateUserInput {
  nombres: string;
  apellidos: string;
  correo: string;
  password: string;
  tipoUsuario: UserType;
  telefono?: string;
  direccion?: string;
}

export class CreateUserUseCase {
  constructor(
    private readonly userRepository: UserRepository,
    private readonly passwordHasher: PasswordHasherPort,
  ) {}

  async execute(input: CreateUserInput): Promise<User> {
    // Se valida antes de consultar la BD; la regla vive solo en el dominio.
    const correo = normalizeInstitutionalEmail(input.correo);

    const existingUser = await this.userRepository.findByEmail(correo);

    if (existingUser) {
      throw new Error('Ya existe un usuario registrado con este correo.');
    }

    const passwordHash = await this.passwordHasher.hash(input.password);

    const now = new Date();

    const user = User.create({
      id: '',
      nombres: input.nombres,
      apellidos: input.apellidos,
      correo,
      passwordHash,
      tipoUsuario: input.tipoUsuario,
      telefono: input.telefono,
      direccion: input.direccion,
      estado: true,
      createdAt: now,
      updatedAt: now,
    });

    return this.userRepository.save(user);
  }
}
