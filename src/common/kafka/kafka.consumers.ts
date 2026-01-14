import { forwardRef, Inject, Injectable, Logger } from '@nestjs/common';
import { KafkaService } from './kafka.service';
import { KAFKA_TOPICS, KAFKA_EVENT_TYPES } from 'src/constants';
import { EachMessagePayload } from 'kafkajs';
import { TokenListingService } from 'src/modules/token-listing/token-listing.service';
import { NotificationService } from 'src/modules/push-notification/notification.service';

@Injectable()
export class KafkaConsumers {
  private readonly logger = new Logger(KafkaConsumers.name);

  constructor(
    private readonly kafkaService: KafkaService, 
    @Inject(forwardRef(() => TokenListingService))
    private readonly tokenListingService: TokenListingService,
    @Inject(forwardRef(() => NotificationService))
    private readonly notificationService: NotificationService,
  ) {}

  /**
   * Initialize all consumers
   */
  async initializeConsumers(): Promise<void> {
    try {
      // Notification events consumer
      await this.kafkaService.createConsumer(
        'notification-events-consumer',
        [KAFKA_TOPICS.SENT_PUSH_NOTIFICATION],
        this.handleNotificationEvents.bind(this),
      );

      // Token events consumer
      await this.kafkaService.createConsumer(
        'token-events-consumer',
        [KAFKA_TOPICS.TOKEN_ADDED, KAFKA_TOPICS.TOKEN_DELETED],
        this.handleTokenEvents.bind(this),
      );

      this.logger.log('All Kafka consumers initialized successfully');
    } catch (error) {
      this.logger.error('Failed to initialize Kafka consumers', error);
      throw error;
    }
  }

  /**
   * Handle notification-related events
   */
  private async handleNotificationEvents(payload: EachMessagePayload): Promise<void> {
    try {
      const message = this.kafkaService.parseMessage(payload.message);
      this.logger.log(`Processing notification event: ${message.eventType}`);

      switch (message.eventType) {
        case KAFKA_EVENT_TYPES.PUSH_NOTIFICATION.SENT:
          await this.processNotificationSent(message.data);
          break;
        default:
          this.logger.warn(`Unknown notification event type: ${message.eventType}`);
      }
    } catch (error) {
      this.logger.error('Error handling notification event', error);
    }
  }

  /**
   * Handle token-related events
   */
  private async handleTokenEvents(payload: EachMessagePayload): Promise<void> {
    try {
      const message = this.kafkaService.parseMessage(payload.message);
      this.logger.log(`Processing token event: ${message.eventType}`);

      switch (message.eventType) {
        case KAFKA_EVENT_TYPES.TOKEN.ADDED:
          await this.processTokenAdded(message.data);
          break;
        case KAFKA_EVENT_TYPES.TOKEN.DELETED:
          await this.processTokenDeleted(message.data);
          break;
        default:
          this.logger.warn(`Unknown token event type: ${message.eventType}`);
      }
    } catch (error) {
      this.logger.error('Error handling token event', error);
    }
  }

  private async processNotificationSent(data: any): Promise<void> {
    this.logger.log(`Processing notification sent event: ${JSON.stringify(data)}`);
    try {
      const { campaignId, userIds, title, message, batchSize, totalBatches } = data;
      
      // Send push notifications to the batch of users
      // await this.notificationService.sendPushNotification(userIds, title, message);
      // Update campaign status
      await this.notificationService.saveNotification(userIds,message,campaignId);
      await this.notificationService.updateCampaignStatus(campaignId, batchSize);
      
      this.logger.log(`Successfully sent push notifications to ${userIds.length} users in batch`);
    } catch (error) {
      this.logger.error('Error processing notification sent event:', error);
      throw error;
    }
  }

  private async processTokenAdded(data: any): Promise<void> {
    this.logger.log(`Token added: ${JSON.stringify(data)}`);
    // Implement your token addition logic here
    // e.g., update token list, notify users, etc.
  }

  private async processTokenDeleted(data: any): Promise<void> {
    console.log(data, 'data');
    this.logger.log(`Token deleted: ${JSON.stringify(data)}`);
    try {
    if (Array.isArray(data.tokenId)) {
      if (!data.tokenId) {
        throw new Error('Invalid message format for array');
      }
      const tokenIds = data.tokenId;
      const status = data.status;
      await this.tokenListingService.updateTokenStatus(tokenIds, status);
    } else if (data.tokenId && data.status) {
      await this.tokenListingService.updateTokenStatus(
        [data.tokenId],
        data.status,
      );
    } else {
      throw new Error('Invalid message format');
    }
    } catch (error) {
        this.logger.error('Error processing token deletion', error);
    }
  }
} 