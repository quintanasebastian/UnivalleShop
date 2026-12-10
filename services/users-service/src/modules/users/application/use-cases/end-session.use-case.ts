import type { SessionRepository } from '../../domain/ports/repositories/session.repository.js';

/** Cierra la sesión: el token deja de servir en todos los microservicios. */
export class EndSessionUseCase {
  constructor(private readonly sessionRepository: SessionRepository) {}

  async execute(token: string | null): Promise<void> {
    if (token) {
      await this.sessionRepository.deleteByToken(token);
    }
  }
}
