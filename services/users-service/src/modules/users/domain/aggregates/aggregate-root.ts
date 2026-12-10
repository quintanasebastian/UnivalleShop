export interface DomainEvent {
  readonly eventName: string;
  readonly occurredAt: Date;
  readonly payload: Record<string, unknown>;
}

/**
 * Clase base para Aggregate Roots en DDD.
 * Usa campo privado (#domainEvents) para no contaminar la serialización JSON.
 */
export abstract class AggregateRoot {
  #domainEvents: DomainEvent[] = [];

  protected recordEvent(
    eventName: string,
    payload: Record<string, unknown> = {},
  ): void {
    this.#domainEvents.push({
      eventName,
      occurredAt: new Date(),
      payload,
    });
  }

  getDomainEvents(): readonly DomainEvent[] {
    return [...this.#domainEvents];
  }

  pullDomainEvents(): DomainEvent[] {
    const events = [...this.#domainEvents];
    this.#domainEvents = [];
    return events;
  }
}
