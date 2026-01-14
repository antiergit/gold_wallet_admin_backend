import { HttpException, Inject, Injectable, forwardRef } from '@nestjs/common';
import { RabbitSubscribe, AmqpConnection } from '@golevelup/nestjs-rabbitmq';
import { RewardRequestsService } from '../../modules//reward-requests/reward-requests.service';
import { TokenListingService } from 'src/modules/token-listing/token-listing.service';

@Injectable()
export class RabbitMqService {
  constructor(
    private readonly rabbitMq: AmqpConnection,
    @Inject(forwardRef(() => RewardRequestsService))
    private readonly rewardRequestsService: RewardRequestsService,
    @Inject(forwardRef(() => TokenListingService))
    private readonly tokenListingService: TokenListingService,
  ) {}

  public publishMessage(
    exchange: string,
    routingKey: string,
    channel: string,
    data: string,
  ) {
    this.rabbitMq.publish(exchange, routingKey, data);
  }

  @RabbitSubscribe({
    exchange: 'exchange1',
    routingKey: 'update-reward-status',
    queue: 'update-reward-status-queue',
    queueOptions: {
      durable: true,
      channel: 'channel-1',
    },
  })
  private async consumeRewardStatusUpdate(data: string) {
    try {
      const parsedData = JSON.parse(data);
      const { userId, status } = parsedData;
      if (!status || (!Array.isArray(userId) && typeof userId !== 'number')) {
        throw new Error('Invalid message format');
      }
      const userIds = Array.isArray(userId) ? userId : [userId];
      await this.rewardRequestsService.updateRewardStatus(userIds, status);
    } catch (error) {
      console.error(
        'Error processing reward status update:',
        error.message,
        error.stack,
      );
      throw new HttpException(error.message, error.status);
    }
  }
  @RabbitSubscribe({
    exchange: 'exchange1',
    routingKey: 'new-token',
    queue: 'new-token-queue',
    queueOptions: {
      durable: true,
      channel: 'channel-1',
    },
  })
  private async consumeNewToken(data: string) {
    try {
      // const parsedData = JSON.parse(data);
      // const { tokenId, tokenData } = parsedData;
      // if (!tokenId || !tokenData) {
      //   throw new Error('Invalid token message format');
      // }
      // Assuming you have logic to process new token data
      // await this.tokenListingService.handleNewToken(tokenId, tokenData);
    } catch (error) {
      console.error(
        'Error processing new token message:',
        error.message,
        error.stack,
      );
      throw new HttpException(error.message, error.status);
    }
  }

  @RabbitSubscribe({
    exchange: 'exchange1',
    routingKey: 'update-token-status',
    queue: 'update-token-status-queue',
    queueOptions: {
      durable: true,
      channel: 'channel-1',
    },
  })
  private async consumeTokenStatusUpdate(data: string) {
    try {
      const parsedData = JSON.parse(data);

      if (Array.isArray(parsedData)) {
        if (!parsedData.every((item) => item.tokenId && item.status)) {
          throw new Error('Invalid message format for array');
        }
        const tokenIds = parsedData.map((item) => item.tokenId);
        const status = parsedData[0].status;
        await this.tokenListingService.updateTokenStatus(tokenIds, status);
      } else if (parsedData.tokenId && parsedData.status) {
        await this.tokenListingService.updateTokenStatus(
          [parsedData.tokenId],
          parsedData.status,
        );
      } else {
        throw new Error('Invalid message format');
      }
    } catch (error) {
      console.error(
        'Error processing token status update:',
        error.message,
        error.stack,
      );
      throw new HttpException(error.message, error.status || 500);
    }
  }
}
