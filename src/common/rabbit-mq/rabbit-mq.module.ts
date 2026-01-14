// import { forwardRef, Module } from '@nestjs/common';
// import { RabbitMqService } from './rabbit-mq.service';
// import { RabbitMQModule } from '@golevelup/nestjs-rabbitmq';
// import { RabbitMqConnection } from './rabbit-mq.connection';
// import { RewardRequestsService } from '../../modules/reward-requests/reward-requests.service';
// import { RewardRequestsProviders } from '../../modules/reward-requests/reward-requests.providers';
// import { DatabasesModule } from '../databases/databases.module';
// import { TokenListingModule } from 'src/modules/token-listing/token-listing.module';

// @Module({
//   imports: [
//     RabbitMQModule.forRoot(RabbitMqConnection),
//     DatabasesModule,
//     forwardRef(() => TokenListingModule),
//   ],
//   providers: [
//     RabbitMqService,
//     RewardRequestsService,
//     ...RewardRequestsProviders,
//   ],
//   exports: [RabbitMqService, RewardRequestsService, ...RewardRequestsProviders],
// })
// export class RabbitMqModule {}
