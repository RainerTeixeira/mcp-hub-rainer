import { Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { UserEntity } from '../../domain/entities/user.entity';

@Injectable()
export class AuthJwtService {
  constructor(
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {}

  async generateTokens(user: UserEntity) {
    const payload = {
      sub: user.id,
      email: user.email,
      role: user.role,
    };

    const jwtExpiresIn = this.configService.get<string>('JWT_EXPIRES_IN', '24h');
    const jwtRefreshExpiresIn = this.configService.get<string>('JWT_REFRESH_EXPIRES_IN', '7d');

    const [accessToken, refreshToken] = await Promise.all([
      this.jwtService.signAsync(payload, {
        secret: this.configService.get<string>('JWT_SECRET'),
        expiresIn: jwtExpiresIn,
      }),
      // Use separate refresh secret if configured to avoid mixing tokens
      this.jwtService.signAsync(payload, {
        secret:
          this.configService.get<string>('JWT_REFRESH_SECRET') ||
          this.configService.get<string>('JWT_SECRET'),
        expiresIn: jwtRefreshExpiresIn,
      }),
    ]);

    return {
      accessToken,
      refreshToken,
      expiresIn: jwtExpiresIn,
    };
  }

  /**
   * Verifica um token JWT.
   * Se `isRefresh` for true, usa o segredo de refresh (JWT_REFRESH_SECRET) quando disponível.
   */
  async verifyToken(token: string, isRefresh = false) {
    const secret = isRefresh
      ? this.configService.get<string>('JWT_REFRESH_SECRET') ||
        this.configService.get<string>('JWT_SECRET')
      : this.configService.get<string>('JWT_SECRET');

    return this.jwtService.verifyAsync(token, { secret });
  }
}
