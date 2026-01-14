import {
  Inject,
  Injectable,
  UnauthorizedException,
  forwardRef,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import * as utilities from '../../helpers/utilies.service';
import { MESSAGES, TIME, EM } from '../../constants';
import { AdminAuthService } from '../../modules/admin-auth/admin-auth.service';
import Admin from '../databases/mysql/entities/admin.entity';

@Injectable()
export class TokensService {
  constructor(
    @Inject(forwardRef(() => AdminAuthService))
    private adminService: AdminAuthService,
    private jwtService: JwtService,
    private configService: ConfigService,
  ) {}

  // async refreshTokens(userId: string, refreshToken: string) {
  //   const user: Admin = await this.adminService.findAdmin({ id: userId });
  //   if (!user.refreshToken)
  //     throw new UnauthorizedException(MESSAGES.ERROR.ACCESS_DENIED);

  //   user.refreshToken = await utilities.decryptCipher(user.refreshToken);
  //   user.refreshToken = JSON.parse(String(user.refreshToken));
  //   if (refreshToken !== user.refreshToken)
  //     throw new UnauthorizedException(MESSAGES.ERROR.ACCESS_DENIED);

  //   const tokens = await this.getTokens({ userId: user.id });
  //   return tokens;
  // }

  // async updateRefreshToken(userId: string, refreshToken: string) {
  //   const hashedRefreshToken = await utilities.encryptCipher(refreshToken);
  //   await this.adminService.updateAdmin(
  //     { id: userId },
  //     { refreshToken: hashedRefreshToken },
  //   );
  // }

  async getTokens(data: any) {
    console.log("JWT SECRET",this.configService.get<string>('JWT_ACCESS_SECRET'))
    const [accessToken, refreshToken, resetPassToken] = await Promise.all([
      this.jwtService.signAsync(
        { ...data },
        {
          secret: this.configService.get<string>('JWT_ACCESS_SECRET'),
          expiresIn: TIME.JWT.SEVEN_DAYS,
        },
      ),

      this.jwtService.signAsync(
        { userId: data.userId },
        {
          secret: this.configService.get<string>('JWT_REFRESH_SECRET'),
          expiresIn: TIME.JWT.THREE_SIXTY_FIVE_DAYS,
        },
      ),
      this.jwtService.signAsync(
        { userId: data.userId },
        {
          secret: this.configService.get<string>('JWT_RESET_SECRET'),
          expiresIn: TIME.JWT.FIVE_MINUTES,
        },
      ),
    ]);

    return { accessToken, refreshToken, resetPassToken };
  }
}
