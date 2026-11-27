import { InternalServerErrorException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { CookieOptions } from 'express';

export const AUTH_JWT_SECRET = 'AUTH_JWT_SECRET';
export const ACCESS_COOKIE_NAME = 'guruhub_access';

export function createJwtSecret(config: ConfigService): string {
  const configuredSecret = config.get<string>('JWT_SECRET')?.trim();
  if (!configuredSecret || configuredSecret.length < 32) {
    throw new Error('JWT_SECRET must be configured with at least 32 characters.');
  }
  return configuredSecret;
}

export function getAccessCookieOptions(): CookieOptions {
  const configuredSameSite = (process.env.AUTH_COOKIE_SAME_SITE || 'lax').toLowerCase();
  if (!['strict', 'lax', 'none'].includes(configuredSameSite)) {
    throw new InternalServerErrorException(
      'AUTH_COOKIE_SAME_SITE must be strict, lax, or none.',
    );
  }

  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production' || configuredSameSite === 'none',
    sameSite: configuredSameSite as 'strict' | 'lax' | 'none',
    path: '/',
    maxAge: 7 * 24 * 60 * 60 * 1000,
  };
}
