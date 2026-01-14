import { forwardRef, Module } from '@nestjs/common';
import { DatabasesModule } from 'src/common/databases/databases.module';
import { AdminAuthController } from './admin-auth.controller';
import { AdminProviders } from './admin-auth.providers';
import { AdminAuthService } from './admin-auth.service';
import { TokensModule } from 'src/common/tokens/token.module';
import { S3Service } from 'src/common/s3/s3.service';

@Module({
  imports: [DatabasesModule, forwardRef(() => TokensModule)],
  controllers: [AdminAuthController],
  providers: [...AdminProviders, AdminAuthService, S3Service],
  exports: [...AdminProviders, AdminAuthService, S3Service],
})
export class AdminAuthModule {}
