import { normalizeInstitutionalEmail } from '../value-objects/institutional-email.js';
import { AggregateRoot } from './aggregate-root.js';

export type UserType = 'estudiante' | 'docente' | 'administrativo';

export interface UserData {
  id: string;
  nombres: string;
  apellidos: string;
  correo: string;
  passwordHash: string;
  tipoUsuario: UserType;
  telefono?: string;
  direccion?: string;
  estado: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface UpdateUserData {
  nombres?: string;
  apellidos?: string;
  telefono?: string;
  direccion?: string;
}

/**
 * Aggregate Root del contexto de Usuarios.
 * Centraliza las invariantes de identidad, correo institucional y ciclo de vida de la cuenta.
 */
export class User extends AggregateRoot {
  private constructor(
    public readonly id: string,
    public nombres: string,
    public apellidos: string,
    public readonly correo: string,
    public readonly passwordHash: string,
    public readonly tipoUsuario: UserType,
    public telefono: string | undefined,
    public direccion: string | undefined,
    public estado: boolean,
    public readonly createdAt: Date,
    public updatedAt: Date,
  ) {
    super();
  }

  static create(data: UserData): User {
    const normalizedEmail = normalizeInstitutionalEmail(data.correo);
    const nombres = data.nombres.trim();
    const apellidos = data.apellidos.trim();

    if (!nombres || !apellidos) {
      throw new Error('Los nombres y apellidos son obligatorios.');
    }

    const user = new User(
      data.id,
      nombres,
      apellidos,
      normalizedEmail,
      data.passwordHash,
      data.tipoUsuario,
      data.telefono,
      data.direccion,
      data.estado,
      data.createdAt,
      data.updatedAt,
    );

    if (!data.id) {
      user.recordEvent('users.user_created', {
        correo: normalizedEmail,
        tipoUsuario: data.tipoUsuario,
      });
    }

    return user;
  }

  ensureActive(): void {
    if (!this.estado) {
      throw new Error('El usuario se encuentra inactivo.');
    }
  }

  updateProfile(data: UpdateUserData): void {
    if (data.nombres !== undefined) {
      const nombres = data.nombres.trim();
      if (!nombres) {
        throw new Error('Los nombres y apellidos son obligatorios.');
      }
      this.nombres = nombres;
    }

    if (data.apellidos !== undefined) {
      const apellidos = data.apellidos.trim();
      if (!apellidos) {
        throw new Error('Los nombres y apellidos son obligatorios.');
      }
      this.apellidos = apellidos;
    }

    if (data.telefono !== undefined) {
      this.telefono = data.telefono;
    }

    if (data.direccion !== undefined) {
      this.direccion = data.direccion;
    }

    this.updatedAt = new Date();
    this.recordEvent('users.user_profile_updated', { userId: this.id });
  }

  deactivate(): void {
    this.estado = false;
    this.updatedAt = new Date();
    this.recordEvent('users.user_deactivated', { userId: this.id });
  }
}

export { User as UserAggregate };
