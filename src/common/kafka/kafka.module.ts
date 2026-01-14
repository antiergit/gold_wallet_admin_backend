import { forwardRef, Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { KafkaService } from './kafka.service';
import { KafkaConsumers } from './kafka.consumers';
import { KafkaInitService } from './kafka-init.service';
import { DatabasesModule } from '../databases/databases.module';
import { TokenListingModule } from 'src/modules/token-listing/token-listing.module';
import { NotificationModule } from 'src/modules/push-notification/notification.module';

@Module({
  imports: [ConfigModule, DatabasesModule, forwardRef(() => TokenListingModule), forwardRef(() => NotificationModule)],
  providers: [KafkaService, KafkaConsumers, KafkaInitService],
  controllers: [],
  exports: [KafkaService, KafkaConsumers],
})
export class KafkaModule {} 