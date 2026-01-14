import { Module } from '@nestjs/common';
import { RewardRequestsController } from './reward-requests.controller';
import { RewardRequestsProviders } from './reward-requests.providers';
import { RewardRequestsService } from './reward-requests.service';
import { DatabasesModule } from 'src/common/databases/databases.module';
// import { RabbitMqModule } from 'src/common/rabbit-mq/rabbit-mq.module';

@Module({
  imports: [DatabasesModule],
  controllers: [RewardRequestsController],
  providers: [...RewardRequestsProviders, RewardRequestsService],
  exports: [...RewardRequestsProviders, RewardRequestsService],
})
export class RewardRequestsModule {}
