import {
  Body,
  Controller,
  Get,
  Post,
  Request,
  Response,
  UseGuards,
} from '@nestjs/common';
import type { Response as ExpressResponse } from 'express';
import { AuthService } from './auth.service';
import { LocalAuthGuard } from './guards/local-auth.guard';
import { JwtAuthGuard } from './guards/jwt-auth.guard';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';
import {
  ACCESS_COOKIE_NAME,
  getAccessCookieOptions,
} from './auth-config';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('register')
  register(@Body() dto: RegisterDto) {
    return this.authService.register(dto);
  }

  @UseGuards(LocalAuthGuard)
  @Post('login')
  login(
    @Request() req: { user: Parameters<AuthService['login']>[0] },
    @Response({ passthrough: true }) res: ExpressResponse,
    @Body() _dto: LoginDto,
  ) {
    const { access_token, user } = this.authService.login(req.user);
    res.cookie(ACCESS_COOKIE_NAME, access_token, getAccessCookieOptions());
    return { user };
  }

  @UseGuards(JwtAuthGuard)
  @Get('me')
  me(@Request() req: { user: Parameters<AuthService['login']>[0] }) {
    return req.user;
  }

  @Post('logout')
  logout(@Response({ passthrough: true }) res: ExpressResponse) {
    res.clearCookie(ACCESS_COOKIE_NAME, getAccessCookieOptions());
    return { ok: true };
  }
}


