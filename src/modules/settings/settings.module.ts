import { Module } from '@nestjs/common';
import { SettingsController } from './settings.controller';
import { BannerProviders } from './settings.providers';
import { SettingsService } from './settings.service';
import { DatabasesModule } from 'src/common/databases/databases.module';

@Module({
  imports: [DatabasesModule],
  controllers: [SettingsController],
  providers: [...BannerProviders, SettingsService],
  exports: [...BannerProviders, SettingsService],
})
export class SettingsModule {}
