import { Module } from '@nestjs/common';
import { BannersController } from './banners.controller';
import { BannerProviders } from './banners.providers';
import { BannersService } from './banners.service';
import { DatabasesModule } from 'src/common/databases/databases.module';

@Module({
  imports: [DatabasesModule],
  controllers: [BannersController],
  providers: [...BannerProviders, BannersService],
  exports: [...BannerProviders, BannersService],
})
export class BannersModule {}
