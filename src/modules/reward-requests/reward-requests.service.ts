import { Inject, forwardRef } from '@nestjs/common';
import {
  GetParamsRequestDto,
  ListFilterDto,
  RewardApproveRejectDto,
} from './reward-requests.dto';
import * as CM from 'src/constants';
import RewardHistory from 'src/common/databases/mysql/entities/reward_history.entity';
import { RabbitMqService } from 'src/common/rabbit-mq/rabbit-mq.service';
import Users from 'src/common/databases/mysql/entities/users.entity';
import { Op, Sequelize } from 'sequelize';

export class RewardRequestsService {
  constructor(
    @Inject(CM.REWARD_REQUESTS_REPOSITORY)
    private readonly rewardHistory: typeof RewardHistory,
    @Inject(forwardRef(() => RabbitMqService))
    private rabbitMqService: RabbitMqService,
    @Inject(CM.USERS_REPOSITORY)
    private readonly userRepository: typeof Users,
  ) {}

  async rewardRequestList(
    param: GetParamsRequestDto,
    query: ListFilterDto,
  ): Promise<{ list: RewardHistory[]; totalCount: number }> {
    const { page, limit } = param;
    const { search } = query;
    const validatedPage = Math.max(page, 1);
    const validatedLimit = Math.max(limit, 1);
    const offSet = (validatedPage - 1) * validatedLimit;
    const whereCondition = {
      status: 2,
    };

    if (search) {
      whereCondition[Op.or] = [
        Sequelize.literal(`users.default_wallet_address LIKE '%${search}%'`),
        Sequelize.literal(`RewardHistory.amount LIKE '${search}%'`),
      ];
    }
    const { rows: transactions, count } =
      await this.rewardHistory.findAndCountAll({
        where: whereCondition,
        limit: validatedLimit,
        offset: offSet,
        order: [['updated_at', 'DESC']],
        include: [
          {
            model: Users,
            as: 'users',
            attributes: ['wallet_name', 'default_wallet_address'],
            required: true,
          },
        ],
        attributes: {
          include: [
            [
              Sequelize.literal(`
                (SELECT COUNT(u1.id)
                 FROM users u1
                 WHERE u1.used_code = users.code)
              `),
              'referral_count',
            ],
            [
              Sequelize.literal(`
                (SELECT IFNULL(SUM(total_claimed_amount), 0)
                 FROM reward_total_earnings_history reh
                 WHERE reh.user_id = users.id)
              `),
              'total_withdrawals_completed',
            ],
          ],
        },
      });

    return { list: transactions, totalCount: count };
  }

  async updateRewardStatus(userIds: string[], status: number): Promise<void> {
    await this.rewardHistory.update({ status }, { where: { id: userIds } });
  }
  async rewardApproveReject(
    payload: RewardApproveRejectDto,
  ): Promise<{ message: string }> {
    const { rewardRequestIds, status, requestType, dateTime } = payload;
    const statusMapping: Record<string, number> = {
      approved: 1,
      rejected: 3,
    };

    const numericStatus = statusMapping[status];

    if (requestType === 'ALL') {
      const batchSize = 500;
      let offset = 0;
      let batch;

      do {
        batch = await this.rewardHistory.findAll({
          where: {
            status: 3,
            ...(dateTime && { updated_at: { [Op.lte]: new Date(dateTime) } }),
          },
          limit: batchSize,
          offset,
        });

        if (batch.length > 0) {
          const messages = batch.map((request) => ({
            userId: request.id,
            status: numericStatus,
          }));
          await this.publishToRabbitMQ(messages);
        }

        offset += batchSize;
      } while (batch.length === batchSize);
    }

    if (rewardRequestIds.length > 0 && requestType === 'SELECT') {
      await this.rewardHistory.update(
        { status: numericStatus },
        { where: { id: rewardRequestIds } },
      );
    }
    return { message: `Reward requests ${status} successfully` };
  }

  private async publishToRabbitMQ(messages: unknown[]): Promise<void> {
    await Promise.all(
      messages.map((message) =>
        this.rabbitMqService.publishMessage(
          'exchange1',
          'update-reward-status',
          'channel-1',
          JSON.stringify(message),
        ),
      ),
    );
  }
}
