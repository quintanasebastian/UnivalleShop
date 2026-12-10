import type { RecommendationsPort } from '../domain/ports/recommendations.port';

export function getRecommendations(port: RecommendationsPort, signal?: AbortSignal) {
  return port.list(signal);
}
