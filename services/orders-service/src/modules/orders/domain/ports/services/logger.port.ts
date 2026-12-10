export interface LoggerPort {
  warn(message: string): void;
  error(message: string, trace?: string): void;
}

export const LOGGER_PORT = Symbol('LOGGER_PORT');
