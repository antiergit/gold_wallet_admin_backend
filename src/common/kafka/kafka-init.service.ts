import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { KafkaConsumers } from './kafka.consumers';

@Injectable()
export class KafkaInitService implements OnModuleInit {
  private readonly logger = new Logger(KafkaInitService.name);

  constructor(private readonly kafkaConsumers: KafkaConsumers) {}

  async onModuleInit() {
    // Initialize Kafka consumers in background without blocking startup
    this.initializeKafkaConsumersInBackground();
  }

  private async initializeKafkaConsumersInBackground(): Promise<void> {
    try {
      this.logger.log('Initializing Kafka consumers in background...');
      await this.kafkaConsumers.initializeConsumers();
      this.logger.log('✅ Kafka consumers initialized successfully');
    } catch (error) {
      this.logger.error('❌ Failed to initialize Kafka consumers', error);
      // Retry after 5 seconds
      setTimeout(() => {
        this.initializeKafkaConsumersInBackground();
      }, 5000);
    }
  }
} 