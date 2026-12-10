import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';

import {
  UserSchema,
  UserMongoSchema,
} from './infrastructure/schemas/user.schema.js';

import {
  USER_REPOSITORY,
} from './domain/ports/repositories/user.repository.js';
import type { UserRepository } from './domain/ports/repositories/user.repository.js';

import {
  PASSWORD_HASHER,
} from './domain/ports/security/password-hasher.port.js';
import type { PasswordHasherPort } from './domain/ports/security/password-hasher.port.js';

import {
  UserMongoRepositoryAdapter,
} from './infrastructure/adapters/user-mongo.repository.adapters.js';

import {
  BcryptPasswordHasherAdapter,
} from './infrastructure/adapters/bcrypt-password-hasher.adapter.js';

import { CreateUserUseCase } from './application/use-cases/create-user.use-case.js';
import { LoginUserUseCase } from './application/use-cases/login-user.use-case.js';
import { FindUserByIdUseCase } from './application/use-cases/find-user-by-id.use-case.js';
import { FindAllUsersUseCase } from './application/use-cases/find-all-users.use-case.js';
import { UpdateUserUseCase } from './application/use-cases/update-user.use-case.js';
import { DeactivateUserUseCase } from './application/use-cases/deactivate-user.use-case.js';

import { StartSessionUseCase } from './application/use-cases/start-session.use-case.js';
import { ValidateSessionUseCase } from './application/use-cases/validate-session.use-case.js';
import { EndSessionUseCase } from './application/use-cases/end-session.use-case.js';

import { SESSION_REPOSITORY } from './domain/ports/repositories/session.repository.js';
import type { SessionRepository } from './domain/ports/repositories/session.repository.js';
import { TOKEN_GENERATOR } from './domain/ports/security/token-generator.port.js';
import type { TokenGeneratorPort } from './domain/ports/security/token-generator.port.js';
import { SessionMongoRepositoryAdapter } from './infrastructure/adapters/session-mongo.repository.adapter.js';
import { CryptoTokenGeneratorAdapter } from './infrastructure/adapters/crypto-token-generator.adapter.js';
import {
  SessionSchema,
  SessionMongoSchema,
} from './infrastructure/schemas/session.schema.js';

import { UsersController } from './presentation/controllers/users.controller.js';
import { SessionController } from './presentation/controllers/session.controller.js';

@Module({
  imports: [
    MongooseModule.forFeature([
      {
        name: UserSchema.name,
        schema: UserMongoSchema,
      },
      {
        name: SessionSchema.name,
        schema: SessionMongoSchema,
      },
    ]),
  ],

  controllers: [UsersController, SessionController],

  providers: [
    {
      provide: USER_REPOSITORY,
      useClass: UserMongoRepositoryAdapter,
    },
    {
      provide: PASSWORD_HASHER,
      useClass: BcryptPasswordHasherAdapter,
    },
    {
      provide: SESSION_REPOSITORY,
      useClass: SessionMongoRepositoryAdapter,
    },
    {
      provide: TOKEN_GENERATOR,
      useClass: CryptoTokenGeneratorAdapter,
    },

    {
      provide: CreateUserUseCase,
      useFactory: (
        userRepository: UserRepository,
        passwordHasher: PasswordHasherPort,
      ) => new CreateUserUseCase(userRepository, passwordHasher),
      inject: [USER_REPOSITORY, PASSWORD_HASHER],
    },
    {
      provide: LoginUserUseCase,
      useFactory: (
        userRepository: UserRepository,
        passwordHasher: PasswordHasherPort,
      ) => new LoginUserUseCase(userRepository, passwordHasher),
      inject: [USER_REPOSITORY, PASSWORD_HASHER],
    },
    {
      provide: FindUserByIdUseCase,
      useFactory: (userRepository: UserRepository) =>
        new FindUserByIdUseCase(userRepository),
      inject: [USER_REPOSITORY],
    },
    {
      provide: FindAllUsersUseCase,
      useFactory: (userRepository: UserRepository) =>
        new FindAllUsersUseCase(userRepository),
      inject: [USER_REPOSITORY],
    },
    {
      provide: UpdateUserUseCase,
      useFactory: (userRepository: UserRepository) =>
        new UpdateUserUseCase(userRepository),
      inject: [USER_REPOSITORY],
    },
    {
      provide: DeactivateUserUseCase,
      useFactory: (userRepository: UserRepository) =>
        new DeactivateUserUseCase(userRepository),
      inject: [USER_REPOSITORY],
    },
    {
      provide: StartSessionUseCase,
      useFactory: (
        sessionRepository: SessionRepository,
        tokenGenerator: TokenGeneratorPort,
      ) => new StartSessionUseCase(sessionRepository, tokenGenerator),
      inject: [SESSION_REPOSITORY, TOKEN_GENERATOR],
    },
    {
      provide: ValidateSessionUseCase,
      useFactory: (
        sessionRepository: SessionRepository,
        userRepository: UserRepository,
      ) => new ValidateSessionUseCase(sessionRepository, userRepository),
      inject: [SESSION_REPOSITORY, USER_REPOSITORY],
    },
    {
      provide: EndSessionUseCase,
      useFactory: (sessionRepository: SessionRepository) =>
        new EndSessionUseCase(sessionRepository),
      inject: [SESSION_REPOSITORY],
    },
  ],

  exports: [USER_REPOSITORY],
})
export class UsersModule {}
