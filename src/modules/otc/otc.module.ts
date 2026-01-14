import { Module } from '@nestjs/common';
import { DatabasesModule } from 'src/common/databases/databases.module';
import { OtcService } from './otc.service';
import { OtcController } from './otc.controller';
import { OtcProviders } from './otc.providers';

@Module({
  imports: [DatabasesModule],
  providers: [OtcService, ...OtcProviders],
  controllers: [OtcController],
  exports: [OtcService],
})
export class OtcModule {} 