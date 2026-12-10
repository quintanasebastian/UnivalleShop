import type { User } from '../../domain/aggregates/user.aggregate.js';
import { InvalidSessionError } from '../../domain/entities/session.entity.js';
import type { SessionRepository } from '../../domain/ports/repositories/session.repository.js';
import type { UserRepository } from '../../domain/ports/repositories/user.repository.js';

/**
 * Comprueba que el token pertenezca a una sesión vigente (no cerrada ni
 * vencida) de un usuario activo. Lo usa el API Gateway en cada solicitud.
 */
export class ValidateSessionUseCase {
  constructor(
    private readonly sessionRepository: SessionRepository,
    private readonly userRepository: UserRepository,
  ) {}

  async execute(token: string | null): Promise<User> {
    if (!token) {
      throw new InvalidSessionError();
    }

    const session = await this.sessionRepository.findByToken(token);

    if (!session || !session.isActive()) {
      throw new InvalidSessionError();
    }

    const user = await this.userRepository.findById(session.usuarioId);

    if (!user || !user.estado) {
      throw new InvalidSessionError();
    }

    return user;
  }
}
