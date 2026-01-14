import { forwardRef, Module } from '@nestjs/common';
import { NotificationController } from './notification.controller';
import { PushNotificationProviders } from './notification.providers';
import { NotificationService } from './notification.service';
import { DatabasesModule } from 'src/common/databases/databases.module';
import { KafkaModule } from 'src/common/kafka/kafka.module';
// import { RabbitMqModule } from 'src/common/rabbit-mq/rabbit-mq.module';

@Module({
  imports: [DatabasesModule, forwardRef(() => KafkaModule)],
  controllers: [NotificationController],
  providers: [...PushNotificationProviders, NotificationService],
  exports: [...PushNotificationProviders, NotificationService],
})
export class NotificationModule {}
