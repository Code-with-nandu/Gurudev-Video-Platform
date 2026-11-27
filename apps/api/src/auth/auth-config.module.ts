import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { AUTH_JWT_SECRET, createJwtSecret } from './auth-config';

@Module({
  imports: [ConfigModule],
  providers: [
    {
      provide: AUTH_JWT_SECRET,
      inject: [ConfigService],
      useFactory: createJwtSecret,
    },
  ],
  exports: [AUTH_JWT_SECRET],
})
export class AuthConfigModule {}
