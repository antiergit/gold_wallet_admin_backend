import { Inject } from '@nestjs/common';
import { literal, Op, Sequelize, WhereOptions } from 'sequelize';
import RewardHistory from 'src/common/databases/mysql/entities/reward_history.entity';
import Users from 'src/common/databases/mysql/entities/users.entity';
import { REWARD_REPOSITORY, STATUS, USERS_REPOSITORY } from 'src/constants';
import { ParamsRequestDtoForGet } from 'src/common/common.dto';
import { RewardFilterDto, RewardInsightResult } from './reward-history.dto';
import * as ExcelJS from 'exceljs';
import { DownloadCsvFile } from '../transaction-history/transaction-history.dto';

export class RewardHistoryService {
  constructor(
    @Inject(REWARD_REPOSITORY)
    private readonly rewardHistoryRepository: typeof RewardHistory,
    @Inject(USERS_REPOSITORY)
    private readonly userRepository: typeof Users,
  ) {}
  async rewardInsights(): Promise<RewardInsightResult> {
    const [
      totalRewardsDistributed,
      totalPendingRewards,
      totalPendingCount,
      totalApprovedCount,
      totalRejectedCount,
      totalReferralsCount,
      totalUnclaimedAmount,
    ] = await Promise.all([
      this.rewardHistoryRepository.findOne({
        attributes: [[literal(`SUM(amount)`), 'total_rewards_distributed']],
        where: {
          status: STATUS.REWARD_STATUS.APPROVED,
        },
        raw: true,
      }),

      this.rewardHistoryRepository.findOne({
        attributes: [[literal(`SUM(amount)`), 'total_pending_rewards']],
        where: {
          status: STATUS.REWARD_STATUS.PENDING,
        },
        raw: true,
      }),

      this.rewardHistoryRepository.count({
        where: { status: STATUS.REWARD_STATUS.PENDING },
      }),

      this.rewardHistoryRepository.count({
        where: { status: STATUS.REWARD_STATUS.APPROVED },
      }),

      this.rewardHistoryRepository.count({
        where: { status: STATUS.REWARD_STATUS.REJECTED },
      }),

      this.userRepository.count({
        where: { referral_code: { [Op.ne]: null } },
      }),

      this.rewardHistoryRepository.findOne({
        attributes: [[literal(`SUM(amount)`), 'total_unclaimed_amount']],
        where: {
          status: {
            [Op.or]: [STATUS.REWARD_STATUS.IDLE, STATUS.REWARD_STATUS.PENDING],
          },
        },
        raw: true,
      }),
    ]);

    const insights = {
      total_rewards_distributed:
        (totalRewardsDistributed as RewardInsightResult)
          ?.total_rewards_distributed || 0,
      total_pending_rewards:
        (totalPendingRewards as RewardInsightResult)?.total_pending_rewards ||
        0,
      total_unclaimed_amount:
        (totalUnclaimedAmount as RewardInsightResult)?.total_unclaimed_amount ||
        0,
      total_pending_count: totalPendingCount || 0,
      total_approved_count: totalApprovedCount || 0,
      total_rejected_count: totalRejectedCount || 0,
      total_referrals_count: totalReferralsCount || 0,
    };
    return insights;
  }

  async rewardHistory(
    param: ParamsRequestDtoForGet,
    query: RewardFilterDto,
  ): Promise<{ list: RewardHistory[]; totalcount: number }> {
    const { page, limit } = param;
    const { search, fromDate, toDate, status, sortDirection } = query;

    const validatedPage = Math.max(page, 1);
    const validatedLimit = Math.max(limit, 1);
    const offSet = (validatedPage - 1) * validatedLimit;

    const where: Record<string, any> = {
      ...this.buildDateFilter(fromDate, toDate),
      ...this.buildSearchFilter(search),
      ...this.buildStatusFilter(status),
    };

    const { rows: rewardHistory, count } =
      await this.rewardHistoryRepository.findAndCountAll({
        where,
        limit: validatedLimit,
        offset: offSet,
        order: [['updated_at', sortDirection || 'DESC']],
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

    return { list: rewardHistory, totalcount: count };
  }

  async rewardHistoryDownload(
    query: DownloadCsvFile,
  ): Promise<ExcelJS.Workbook> {
    const { fromDate, toDate, address } = query;
    const where: Record<string, any> = {
      ...this.buildDateFilter(fromDate, toDate),
      ...this.buildSearchFilter(address),
      status: { [Op.in]: [1, 3] },
    };
    const rewardHistory = await this.getRewardHistory(where);
    return this.generateExcelWorkbook(rewardHistory);
  }

  private async getRewardHistory(
    where: WhereOptions<RewardHistory>,
  ): Promise<RewardHistory[]> {
    return await this.rewardHistoryRepository.findAll({
      where,
      order: [['updated_at', 'DESC']],
      include: [
        {
          model: Users,
          as: 'users',
          attributes: ['wallet_name', 'default_wallet_address'],
          required: true,
        },
        // {
        //   model: RewardEarningsHistory,
        //   as: 'rewardEarnings',
        //   attributes: ['total_claimed_amount'],
        //   required: true,
        // },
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
  }

  private generateExcelWorkbook(transactions: any[]): ExcelJS.Workbook {
    const columnMapping = [
      { columnName: 'User ID', dataKey: 'user_id' },
      { columnName: 'Completed By User ID', dataKey: 'completed_by_user_id' },
      { columnName: 'Coin ID', dataKey: 'coin_id' },
      { columnName: 'Amount', dataKey: 'amount' },
      { columnName: 'Reward For', dataKey: 'reward_for' },
      { columnName: 'Status', dataKey: 'status' },
      { columnName: 'Credited At', dataKey: 'credited_at' },
      {
        columnName: 'Reward Distribution Hash',
        dataKey: 'reward_distribution_hash',
      },
      { columnName: 'Transaction ID', dataKey: 'tx_id' },
      { columnName: 'Created At', dataKey: 'created_at' },
      { columnName: 'Updated At', dataKey: 'updated_at' },
      { columnName: 'Referral Count', dataKey: 'referral_count' },
      {
        columnName: 'Total Withdrawals Completed',
        dataKey: 'total_withdrawals_completed',
      },
      { columnName: 'Wallet Name', dataKey: 'users.dataValues.wallet_name' },
      {
        columnName: 'Default Wallet Address',
        dataKey: 'users.dataValues.default_wallet_address',
      },
      // {
      //   columnName: 'Total Claimed Amount',
      //   dataKey: 'rewardEarnings.[0].dataValues.total_claimed_amount',
      // },
    ];

    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('Transaction History');
    worksheet.columns = columnMapping.map((col) => ({
      header: col.columnName,
      key: col.dataKey,
      width: 35,
    }));

    transactions.forEach((transaction) => {
      const row = columnMapping.reduce((acc, col) => {
        let value = this.getNestedValue(
          transaction.dataValues,
          col.dataKey,
          '',
        );
        if (
          col.dataKey === 'rewardEarnings.[0].dataValues.total_claimed_amount'
        ) {
          value =
            transaction.dataValues.rewardEarnings?.[0]?.dataValues
              ?.total_claimed_amount ?? '';
        }

        acc[col.dataKey] = value;
        return acc;
      }, {});

      worksheet.addRow(row);
    });

    return workbook;
  }

  private getNestedValue(obj: any, path: string, defaultValue: any = ''): any {
    return (
      path.split('.').reduce((acc, key) => {
        const arrayMatch = key.match(/(.+)\[(\d+)\]/);
        if (arrayMatch) {
          const arrayKey = arrayMatch[1];
          const index = parseInt(arrayMatch[2], 10);
          return acc && Array.isArray(acc[arrayKey])
            ? acc[arrayKey][index]
            : undefined;
        }
        return acc && acc[key] !== undefined ? acc[key] : undefined;
      }, obj) ?? defaultValue
    );
  }

  private buildSearchFilter(search: string) {
    if (!search) return {};
    return {
      [Op.or]: [
        {
          '$users.default_wallet_address$': {
            [Op.like]: `%${search}%`,
          },
        },
        {
          amount: {
            [Op.like]: `%${search}%`,
          },
        },
      ],
    };
  }
  private buildDateFilter(fromDate?: string, toDate?: string) {
    const dateFilter: Record<string, any> = {};

    if (fromDate || toDate) {
      const adjustedToDate = toDate
        ? new Date(new Date(toDate).setHours(23, 59, 59, 999))
        : undefined;

      dateFilter.created_at = {
        ...(fromDate && { [Op.gte]: new Date(fromDate) }),
        ...(adjustedToDate && { [Op.lte]: adjustedToDate }),
      };
    }
    return dateFilter;
  }

  private buildStatusFilter(status?: number | number[]) {
    if (!status) {
      return { status: { [Op.in]: [1, 3] } };
    }
    if (Array.isArray(status)) {
      const filteredStatus = status.filter((s) => s !== 2);
      return { status: { [Op.in]: filteredStatus } };
    }
    if (status === 2) {
      return { status: { [Op.in]: [1, 3] } };
    }
    return { status: status };
  }
}
