import { Module } from '@nestjs/common';
import { DatabasesModule } from 'src/common/databases/databases.module';
import { RewardHistoryController } from './reward-history.controller';
import { RewardHistoryProviders } from './reward-history.providers';
import { RewardHistoryService } from './reward-history.service';

@Module({
  imports: [DatabasesModule],
  controllers: [RewardHistoryController],
  providers: [...RewardHistoryProviders, RewardHistoryService],
  exports: [...RewardHistoryProviders, RewardHistoryService],
})
export class RewardHistoryModule {}
