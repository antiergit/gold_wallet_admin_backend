import { forwardRef, Module } from '@nestjs/common';
import { TokensController } from './token.controller';
import { TokensService } from './token.service';
import { JwtModule } from '@nestjs/jwt';
import { DatabasesModule } from '../databases/databases.module';
import { AccessTokenStrategy } from './stratergies/accessTokenStrategy';
import { RefreshTokenStrategy } from './stratergies/refreshTokenStrategy';
import { AdminProviders } from '../../modules/admin-auth/admin-auth.providers';
import { AdminAuthModule } from '../../modules/admin-auth/admin-auth.module';

@Module({
  imports: [
    JwtModule.register({}),
    DatabasesModule,
    forwardRef(() => AdminAuthModule),
  ],
  controllers: [TokensController],
  providers: [
    TokensService,
    AccessTokenStrategy,
    RefreshTokenStrategy,
    ...AdminProviders,
  ],
  exports: [TokensService],
})
export class TokensModule {}
