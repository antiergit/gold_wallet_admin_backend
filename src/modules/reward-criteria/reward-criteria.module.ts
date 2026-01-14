import { Module } from '@nestjs/common';
import { RewardCriteriaController } from './reward-criteria.controller';
import { RewardCriteriaProviders } from './reward-criteria.providers';
import { RewardCriteriaService } from './reward-criteria.service';
import { DatabasesModule } from 'src/common/databases/databases.module';

@Module({
  imports: [DatabasesModule],
  controllers: [RewardCriteriaController],
  providers: [...RewardCriteriaProviders, RewardCriteriaService],
  exports: [...RewardCriteriaProviders, RewardCriteriaService],
})
export class RewardCriteriaModule {}
