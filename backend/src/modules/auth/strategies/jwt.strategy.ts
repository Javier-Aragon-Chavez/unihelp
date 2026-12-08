import { ExtractJwt, Strategy } from 'passport-jwt';
import { PassportStrategy } from '@nestjs/passport';
import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { UsersService } from '../../users/users.service';
import { AuthenticatedUser } from '../authenticated-user';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(
    configService: ConfigService,
    private readonly usersService: UsersService,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: configService.getOrThrow<string>('JWT_SECRET'),
    });
  }

  // El token solo identifica: estado y rol se leen de la base de datos en cada petición
  async validate(payload: { sub?: string }): Promise<AuthenticatedUser> {
    const user = payload.sub ? await this.usersService.findById(payload.sub) : null;
    if (!user?.isActive) {
      throw new UnauthorizedException('Sesión no válida');
    }
    return { id: user.id, email: user.email, role: user.role };
  }
}
