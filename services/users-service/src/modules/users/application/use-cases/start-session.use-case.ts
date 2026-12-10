import { Session } from '../../domain/entities/session.entity.js';
import type { SessionRepository } from '../../domain/ports/repositories/session.repository.js';
import type { TokenGeneratorPort } from '../../domain/ports/security/token-generator.port.js';

export class StartSessionUseCase {
  constructor(
    private readonly sessionRepository: SessionRepository,
    private readonly tokenGenerator: TokenGeneratorPort,
  ) {}

  async execute(usuarioId: string): Promise<Session> {
    const session = Session.start(this.tokenGenerator.generate(), usuarioId);

    await this.sessionRepository.save(session);

    return session;
  }
}
