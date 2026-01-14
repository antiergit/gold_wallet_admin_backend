import { Module } from '@nestjs/common';
import { DashboardController } from './dashboard.controller';
import { DashboardProviders } from './dashboard.providers';
import { DashboardService } from './dashboard.service';
import { DatabasesModule } from 'src/common/databases/databases.module';
import { AppsFlyerService } from 'src/helpers/appsFlyer.service';

@Module({
  imports: [DatabasesModule],
  controllers: [DashboardController],
  providers: [...DashboardProviders, DashboardService, AppsFlyerService],
  exports: [...DashboardProviders, DashboardService],
})
export class DashboardModule {}
