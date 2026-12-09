import { Controller, Get, Headers, ServiceUnavailableException, UnauthorizedException, UseGuards } from '@nestjs/common';
import { InternalTokenGuard } from '../../../shared/presentation/internal-token.guard.js';
import { GetRecommendations } from '../application/get-recommendations.use-case.js';
import { RecommendationSourceUnavailableError } from '../domain/recommendations.js';

@Controller()
export class RecommendationsController {
  constructor(private readonly recommendations: GetRecommendations) {}

  @Get('health')
  health() {
    return { ok: true };
  }

  @Get('recomendaciones')
  @UseGuards(InternalTokenGuard)
  async list(@Headers('x-usuario-id') userId?: string) {
    if (!userId) throw new UnauthorizedException('Debes iniciar sesión.');
    try {
      return await this.recommendations.execute(userId);
    } catch (error) {
      if (error instanceof RecommendationSourceUnavailableError) throw new ServiceUnavailableException(error.message);
      throw error;
    }
  }
}
