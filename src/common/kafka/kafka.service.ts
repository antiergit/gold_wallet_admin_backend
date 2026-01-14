import { Injectable, Logger, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Kafka, Producer, Consumer, EachMessagePayload, KafkaMessage } from 'kafkajs';
import { KafkaMessageDto } from './kafka.dto';
import { KAFKA_TOPICS, KAFKA_EVENT_TYPES } from 'src/constants';
import { getEnvironmentManager } from 'src/constants/environments.constant';
import { v4 as uuidv4 } from 'uuid';

@Injectable()
export class KafkaService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(KafkaService.name);
  private kafka: Kafka;
  private producer: Producer;
  private consumers: Map<string, Consumer> = new Map();
  private readonly env = getEnvironmentManager();

  constructor(private configService: ConfigService) {
    this.initializeKafka();
  }

  private initializeKafka() {
    const kafkaConfig = this.env.KAFKA;
    this.kafka = new Kafka({
      clientId: kafkaConfig.CLIENT_ID,
      brokers: kafkaConfig.BROKERS,
    //   ssl: kafkaConfig.SSL,
    //   sasl: kafkaConfig.USERNAME && kafkaConfig.PASSWORD ? {
    //     mechanism: 'plain',
    //     username: kafkaConfig.USERNAME,
    //     password: kafkaConfig.PASSWORD,
    //   } : undefined,
    });

    this.producer = this.kafka.producer({
      allowAutoTopicCreation: true,
      transactionTimeout: 30000,
    });
  }

  async onModuleInit() {
    try {
      await this.producer.connect();
      this.logger.log('Kafka producer connected successfully');
    } catch (error) {
      this.logger.error('Failed to connect Kafka producer', error);
    }
  }

  async onModuleDestroy() {
    try {
      await this.producer.disconnect();
      
      // Disconnect all consumers
      for (const consumer of this.consumers.values()) {
        await consumer.disconnect();
      }
      
      this.logger.log('Kafka connections closed successfully');
    } catch (error) {
      this.logger.error('Error closing Kafka connections', error);
    }
  }

  /**
   * Send a message to a Kafka topic
   */
  async sendMessage(
    topic: string,
    message: KafkaMessageDto,
    partition?: number,
  ): Promise<void> {
    try {
      const messageBuffer = Buffer.from(JSON.stringify(message));
      
      await this.producer.send({
        topic,
        messages: [
          {
            key: message.messageId,
            value: messageBuffer,
            partition,
            timestamp: Date.now().toString(),
          },
        ],
      });

      this.logger.log(`Message sent to topic ${topic}: ${message.eventType}`);
    } catch (error) {
      this.logger.error(`Failed to send message to topic ${topic}`, error);
      throw error;
    }
  }

  /**
   * Create and send a standardized Kafka message
   */
  async publishEvent(
    topic: string,
    eventType: string,
    data: Record<string, any>,
    metadata?: Record<string, any>,
  ): Promise<void> {
    console.log("publishEvent",Date.now().toString());
    const message: KafkaMessageDto = {
      messageId: uuidv4(),
      eventType,
      timestamp: Date.now().toString(),
      source: this.env.KAFKA.CLIENT_ID,
      data,
      metadata,
    };

    await this.sendMessage(topic, message);
  }

  /**
   * Create a consumer for a specific topic
   */
  async createConsumer(
    groupId: string,
    topics: string[],
    handler: (payload: EachMessagePayload) => Promise<void>,
  ): Promise<void> {
    try {
      const consumer = this.kafka.consumer({
        groupId,
        // sessionTimeout: 30000,
        // heartbeatInterval: 3000,
        // rebalanceTimeout: 30000,
        // maxBytesPerPartition: 1048576, // 1MB
      });

      await consumer.connect();
      await consumer.subscribe({ topics, fromBeginning: false });

      await consumer.run({
        eachMessage: async (payload) => {
          try {
            await handler(payload);
          } catch (error) {
            this.logger.error(`Error processing message from topic ${payload.topic}`, error);
          }
        },
      });

      this.consumers.set(groupId, consumer);
      this.logger.log(`Consumer created for topics: ${topics.join(', ')}`);
    } catch (error) {
      this.logger.error(`Failed to create consumer for topics: ${topics.join(', ')}`, error);
      throw error;
    }
  }

  /**
   * Parse Kafka message to KafkaMessageDto
   */
  parseMessage(message: KafkaMessage): KafkaMessageDto {
    try {
      const value = message.value?.toString();
      if (!value) {
        throw new Error('Message value is empty');
      }
      
      return JSON.parse(value) as KafkaMessageDto;
    } catch (error) {
      this.logger.error('Failed to parse Kafka message', error);
      throw error;
    }
  }

  /**
   * Send notification sent event
   */
  async publishPushNotificationSent(notificationData: {
    notificationId: string;
    userId: number;
    type: string;
    title: string;
    message: string;
    sentAt: string;
  }): Promise<void> {
    await this.publishEvent(
      KAFKA_TOPICS.SENT_PUSH_NOTIFICATION,
      KAFKA_EVENT_TYPES.PUSH_NOTIFICATION.SENT,
      notificationData,
    );
  }

  /**
   * Send token added event
   */
  async publishTokenAdded(tokenData: {
    tokenId: number;
    tokenName: string;
    tokenSymbol: string;
    contractAddress: string;
    network: number;
    cmcId: number;
    createdAt: string;
  }): Promise<void> {
    await this.publishEvent(
      KAFKA_TOPICS.TOKEN_ADDED,
      KAFKA_EVENT_TYPES.TOKEN.ADDED,
      tokenData,
    );
  }

  /**
   * Send token deleted event
   */
  async publishTokenDeleted(tokenData: any[]): Promise<void> {
    await this.publishEvent(
      KAFKA_TOPICS.TOKEN_DELETED,
      KAFKA_EVENT_TYPES.TOKEN.DELETED,
      tokenData,
    );
  }

  /**
   * Health check for Kafka connection
   */
  async healthCheck(): Promise<boolean> {
    try {
      const admin = this.kafka.admin();
      await admin.connect();
      await admin.listTopics();
      await admin.disconnect();
      return true;
    } catch (error) {
      this.logger.error('Kafka health check failed', error);
      return false;
    }
  }

  /**
   * Get consumer lag information
   */
//   async getConsumerLag(groupId: string, topic: string): Promise<any> {
//     try {
//       const consumer = this.consumers.get(groupId);
//       if (!consumer) {
//         throw new Error(`Consumer for group ${groupId} not found`);
//       }

//       const admin = this.kafka.admin();
//       await admin.connect();

//       const lagInfo = await admin.fetchOffsets({
//         groupId,
//         topic,
//       });

//       await admin.disconnect();
//       return lagInfo;
//     } catch (error) {
//       this.logger.error(`Failed to get consumer lag for group ${groupId}`, error);
//       throw error;
//     }
//   }
} 