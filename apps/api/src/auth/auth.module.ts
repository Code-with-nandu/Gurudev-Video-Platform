import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { AuthService } from './auth.service';
import { AuthController } from './auth.controller';
import { UsersModule } from '../users/users.module';
import { LocalStrategy } from './strategies/local.strategy';
import { JwtStrategy } from './strategies/jwt.strategy';
import { AUTH_JWT_SECRET } from './auth-config';
import { AuthConfigModule } from './auth-config.module';

@Module({
  imports: [
    UsersModule,
    PassportModule,
    AuthConfigModule,
    JwtModule.registerAsync({
      imports: [ConfigModule, AuthConfigModule],
      inject: [ConfigService, AUTH_JWT_SECRET],
      useFactory: (config: ConfigService, secret: string) => ({
        secret,
        signOptions: { expiresIn: config.get<string>('JWT_EXPIRY') || '7d' },
      }),
    }),
  ],
  providers: [
    AuthService,
    LocalStrategy,
    JwtStrategy,
  ],
  controllers: [AuthController],
  exports: [AuthService],
})
export class AuthModule {}

