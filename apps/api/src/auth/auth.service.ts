import { ForbiddenException, Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { UsersService } from '../users/users.service';
import * as bcrypt from 'bcrypt';
import { RegisterDto } from './dto/register.dto';
import { Role, UserStatus } from '@prisma/client';

export type AuthenticatedUser = {
  id: string;
  email: string;
  name: string | null;
  role: Role;
  status: UserStatus;
};

@Injectable()
export class AuthService {
  constructor(
    private usersService: UsersService,
    private jwtService: JwtService,
  ) {}

  async validateUser(email: string, password: string): Promise<AuthenticatedUser | null> {
    const user = await this.usersService.findByEmail(email.trim().toLowerCase());
    if (!user) return null;

    const ok = await bcrypt.compare(password, user.password);
    if (!ok) return null;

    if (user.status === UserStatus.PENDING) {
      throw new ForbiddenException('Your account is awaiting admin approval.');
    }
    if (user.status === UserStatus.REJECTED) {
      throw new ForbiddenException('Your registration was not approved.');
    }
    if (user.status !== UserStatus.ACTIVE) {
      throw new ForbiddenException('This account is not active. Contact an administrator.');
    }

    return {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      status: user.status,
    };
  }

  register(dto: RegisterDto) {
    return this.usersService.register(dto);
  }

  login(user: AuthenticatedUser) {
    const payload = { sub: user.id, email: user.email, role: user.role };
    const { status: _status, ...publicUser } = user;
    return { access_token: this.jwtService.sign(payload), user: publicUser };
  }
}
