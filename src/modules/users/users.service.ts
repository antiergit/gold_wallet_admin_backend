import { Inject, Injectable } from '@nestjs/common';
import {
  COIN_REPOSITORY,
  DEVICES_REPOSITORY,
  REWARD_REPOSITORY,
  REWARD_TOTAL_EARNING_REPOSITORY,
  SEQUELIZE,
  STATUS,
  TRANSACTION_REPOSITORY,
  USERS_REPOSITORY,
  WALLETS_REPOSITORY,
  // TRANSACTION_TYPE,
} from '../../constants';
import { Users } from '../../common/databases/mysql/entities/users.entity';
import { Wallets } from '../../common/databases/mysql/entities/wallets.entity';
import * as usersDto from './users.dto';
import * as ExcelJS from 'exceljs';
import { Op, Sequelize, WhereOptions, Order } from 'sequelize';
import Coins from 'src/common/databases/mysql/entities/coins.entity';
import CoinsMarkets from 'src/common/databases/mysql/entities/coins_markets.entity';
import TrnxHistory from 'src/common/databases/mysql/entities/trnx_history.entity';
import RewardHistory from 'src/common/databases/mysql/entities/reward_history.entity';
import RewardEarningsHistory from 'src/common/databases/mysql/entities/reward_earnings_history.entity';
import { ParamsRequestDtoForGet } from 'src/common/common.dto';
import Devices from 'src/common/databases/mysql/entities/devices.entity';
import * as Utilies from '../../helpers/utilies.service';
import { COIN_FAMILY } from 'src/constants';
export type TRANSACTION_TYPE =
  (typeof STATUS.TRANSACTION_TYPE)[keyof typeof STATUS.TRANSACTION_TYPE];

@Injectable()
export class UsersService {
  constructor(
    @Inject(USERS_REPOSITORY)
    private readonly usersRepository: typeof Users,
    @Inject(WALLETS_REPOSITORY)
    private readonly walletsRepository: typeof Wallets,
    @Inject(COIN_REPOSITORY)
    private readonly coinsRepository: typeof Coins,
    @Inject(TRANSACTION_REPOSITORY)
    private readonly transactionRepository: typeof TrnxHistory,
    @Inject(REWARD_REPOSITORY)
    private readonly rewardRepository: typeof RewardHistory,
    @Inject(REWARD_TOTAL_EARNING_REPOSITORY)
    private readonly rewardEarningsHistory: typeof RewardEarningsHistory,
    @Inject(DEVICES_REPOSITORY)
    private readonly devicesRepository: typeof Devices,
    @Inject(SEQUELIZE) private readonly sequelize: Sequelize,
  ) { }

  private buildOrderClause(query: usersDto.BuildOrderQuery): Order {
    const { order, dateOrder } = query;
    return [['created_at', order || 'DESC']];
    // return [[dateOrder ? 'evm_portfolio_bal' : 'created_at', order || 'DESC']];
  }

  //   private async fetchUsers(
  //     where: WhereOptions<Users>,
  //     order: Order,
  //     network?: string | string[],
  //   ): Promise<Users[]> {
  //     const attributes: any[] = [
  //       'id',
  //       'wallet_name',
  //       'default_wallet_address',
  //       'evm_portfolio_bal',
  //       'created_at',
  //       [
  //         Sequelize.literal(`(
  //           SELECT IFNULL(SUM(TRUNCATE(w.balance * cm.current_price, 8)), 0)
  //           FROM wallets w
  //           JOIN coins c ON w.coin_id = c.id
  //           JOIN coins_markets cm ON c.price_source_slug = cm.price_source_slug
  //           WHERE w.user_id = Users.id
  //             AND cm.fiat_currency = 'usd'
  //             AND w.coin_family NOT IN ('eth', 'bnb', 'arb', 'avax', 'base', 'mnt', 'pol')
  //         )`),
  //         'wallets_total_balance',
  //       ],
  //     ];
  // console.log("=====================networknetwork========+>>>>>>>>>>>>>>>>>>",network);

  //     // Only include wallet_address subquery if network is passed
  //     if (network) {
  //       attributes.push([
  //         this.getLatestWalletAddressQuery(network),
  //         'wallet_address',
  //       ]);
  //     }

  //     return await Users.findAll({
  //       where,
  //       order,
  //       attributes,
  //     });
  //   }

  private async fetchUsers(
    where: WhereOptions<Users>,
    order: Order,
    attributes: any[],
    includeWhere?: WhereOptions<Wallets>,
  ): Promise<Users[]> {
    return await Users.findAll({
      where,
      order,
      attributes,
      include: [
        {
          model: Wallets,
          as: 'wallets',
          attributes: ['wallet_id', 'wallet_name', 'wallet_address'],
          where: includeWhere,
        },
      ],
    });
  }

  async getNetworks(): Promise<Coins[]> {
    const network = this.coinsRepository.findAll({
      where: {
        is_token: STATUS.COMMON_STATUS.FALSE,
      },
      attributes: [
        'coin_id',
        'coin_name',
        'coin_symbol',
        'cmc_id',
        'coin_image',
        'coin_family',
        'is_token',
        'decimals',
        'coin_status',
        'is_on_cmc',
        'for_swap',
      ],
    });

    return network;
  }

  private getPagination(params: usersDto.GetParamsRequestDto): {
    page: number;
    limit: number;
    offset: number;
  } {
    const page = params.page ?? 1;
    const limit = Number(params.limit ?? 100);
    const offset = (page - 1) * limit;
    return { page, limit, offset };
  }

  private getTransactionFilter(transactionCount?: string) {
    const condition = Utilies.getTransactionCondition(transactionCount);
    if (!condition) return {};
    return {
      where: {
        [Op.and]: Sequelize.literal(`
          (
            SELECT COUNT(*) 
            FROM trnx_histories th
            WHERE EXISTS (
              SELECT 1 FROM wallets w
              WHERE w.user_id = Users.user_id
                AND (th.from_adrs = w.wallet_address OR th.to_adrs = w.wallet_address)
            )
          ) ${condition}
        `),
      },
    };
  }

  private async countUsersWithTransactionFilter(
    whereClause: WhereOptions<Users>,
    order: Order,
    transactionFilter: string | null,
    search: string | null,
    network?: string | string[],
    limit?: number,
    offset?: number,
  ): Promise<any> {
    const whereConditions: WhereOptions<Users> = { ...whereClause };
    return this.usersRepository.count({
      where: {
        ...whereConditions,
        ...(search
          ? Sequelize.literal(`
              EXISTS (
                SELECT 1
                FROM wallets w
                WHERE w.user_id = Users.id
                AND w.wallet_address LIKE '${search}'
              )
            `)
          : {}),
      },
      // where: where,
      // order,
      // limit,
      // offset,
      include: [
        {
          model: Wallets,
          as: 'wallets',
          attributes: ['id', 'wallet_name', 'wallet_address'],
          ...(network
            ? {
              where: {
                coin_family: Array.isArray(network)
                  ? { [Op.in]: network }
                  : network,
              },
            }
            : {}),
        },
      ],
      attributes: [
        'id',
        'wallet_name',
        'default_wallet_address',
        'evm_portfolio_bal',
        'created_at',
        // [
        //   Sequelize.literal(`(
        //     SELECT COUNT(*)
        //     FROM trnx_history
        //     WHERE trnx_history.user_id = Users.id
        //   )`),
        //   'transaction_count',
        // ],
        [
          Sequelize.literal(`(
            SELECT w.wallet_address
            FROM wallets w
            WHERE w.user_id = Users.id
            ORDER BY w.created_at DESC
            LIMIT 1
          )`),
          'wallet_address',
        ],
      ],
      ...(transactionFilter
        ? {
          having: Sequelize.literal(
            `(
                SELECT COUNT(*)
                FROM trnx_histories
                WHERE trnx_histories.user_id = Users.user_id
              ) ${transactionFilter}`,
          ),
        }
        : {}),
      ...(limit ? { limit } : {}),
      ...(offset ? { offset } : {}),
    });
  }
  private async getFilteredUsers(
    whereClause: WhereOptions<Users>,
    order: Order,
    transactionFilter: string | null,
    search: string | null,
    network?: string | string[],
    limit?: number,
    offset?: number,
  ): Promise<{ list: Users[]; totalCount: number }> {
    const whereConditions: WhereOptions<Users> = { ...whereClause };

    const { rows: totalUsers, count } =
      await this.usersRepository.findAndCountAll({
        where: {
          ...whereConditions,
          ...(search
            ? Sequelize.literal(`
              EXISTS (
                SELECT 1
                FROM wallets w
                WHERE w.user_id = Users.id
                AND w.wallet_address LIKE '${search}'
              )
            `)
            : {}),
        },
        order,
        include: [
          {
            model: Wallets,
            as: 'wallets',
            attributes: ['id', 'wallet_name', 'wallet_address'],
            ...(network
              ? {
                where: {
                  coin_family: Array.isArray(network)
                    ? { [Op.in]: network }
                    : network,
                },
              }
              : {}),
          },
        ],
        attributes: [
          'id',
          'wallet_name',
          'default_wallet_address',
          'evm_portfolio_bal',
          'created_at',
          [
            Sequelize.literal(`(
            SELECT w.wallet_address
            FROM wallets w
            WHERE w.user_id = Users.id
            ORDER BY w.created_at DESC
            LIMIT 1
          )`),
            'wallet_address',
          ],
        ],
        ...(transactionFilter
          ? {
            having: Sequelize.literal(
              `(
                SELECT COUNT(*)
                FROM trnx_histories
                WHERE trnx_histories.user_id = Users.user_id
              ) ${transactionFilter}`,
            ),
          }
          : {}),
        ...(limit ? { limit } : {}),
        ...(offset ? { offset } : {}),
      });

    return { list: totalUsers, totalCount: count };
  }

  async getAllUsers(
    params: usersDto.GetParamsRequestDto,
    filters: usersDto.GetUsersDetailsDto,
  ): Promise<{ users: { rows: Users[] }; page: number; count: number }> {
    try {
      const { page, limit, offset } = this.getPagination(params);
      const findOptions = this.buildFindOptions(filters, limit, offset);

      const { rows: userList, count } =
        await this.usersRepository.findAndCountAll(findOptions);

      return { users: { rows: userList }, page, count };
    } catch (error) {
      console.error('Error in getAllUsers:', error);
      throw new Error(`Failed to fetch users: ${error.message}`);
    }
  }

  private buildFindOptions(
    filters: usersDto.GetUsersDetailsDto,
    limit: number,
    offset: number,
  ): any {
    const whereClause = this.buildWhereClause(filters);
    const orderClause = this.buildSorting(filters);
    const attributes = this.getUserAttributes(filters?.network);
    const transactionFilter = this.getTransactionFilter(filters.transactionCount);

    return {
      where: whereClause,
      order: orderClause,
      limit,
      offset,
      attributes,
      ...transactionFilter,
    };
  }

  private getIncludeOptions(network?: number | number[]) {
    let whereCondition: any = {};
    if (network) {
      whereCondition = {
        coin_family: Array.isArray(network) ? { [Op.in]: network } : network,
      }
    }
    return [{
      model: Wallets,
      as: 'wallets',
      attributes: ['wallet_id', 'wallet_name', 'wallet_address'],
      where: whereCondition,
    }];
  }

  private getUserAttributes(network?: number | number[]) {
    const networkFilter = this.buildNetworkFilterForAttributes(network);

    return [
      'user_id',
      'user_name',
      'created_at',
      'device_id',
      [this.getLatestWalletAddressQuery(network), 'wallet_address'],
      [
        Sequelize.literal(`(
          SELECT w.wallet_name 
          FROM wallets w 
          WHERE w.user_id = Users.user_id
          ORDER BY w.created_at DESC 
          LIMIT 1
        )`),
        'wallet_name',
      ],
      [
        Sequelize.literal(`(
          SELECT IFNULL(SUM(TRUNCATE(CAST(w.balance AS DECIMAL(30,18)) * cm.value, 8)), 0)
          FROM wallets w
          JOIN coins c ON w.coin_id = c.coin_id
          JOIN coin_price_in_fiats cm ON c.coin_id = cm.coin_id
          WHERE w.user_id = Users.user_id
            AND cm.fiat_type = 'USD'
            ${networkFilter}
        )`),
        'wallets_total_balance',
      ],
    ];
  }

  private buildNetworkFilterForAttributes(network?: number | number[]): string {
    if (!network) {
      return ''; // No network filter
    }

    if (Array.isArray(network)) {
      if (network.length === 0) {
        return ''; // Empty array means no filter
      }

      // Validate that all values are numbers
      const validNetworks = network.filter(n => typeof n === 'number' && !isNaN(n));
      if (validNetworks.length === 0) {
        return ''; // No valid networks
      }

      return `AND w.coin_family IN (${validNetworks.join(',')})`;
    }

    // Single network value
    if (typeof network === 'number' && !isNaN(network)) {
      return `AND w.coin_family = ${network}`;
    }

    return ''; // Invalid network value
  }

  private getLatestWalletAddressQuery(network?: number | number[]) {
    let query = `(
      SELECT w.wallet_address 
      FROM wallets w 
      WHERE w.user_id = Users.user_id and w.default_wallet = 1`;

    const networkFilter = this.buildNetworkFilterForAttributes(network);
    if (networkFilter) {
      query += ` ${networkFilter}`;
    }

    query += ` ORDER BY w.created_at DESC LIMIT 1)`;
    return Sequelize.literal(query);
  }

  async getRewardDetail(
    params: usersDto.GetParamsRequestDto,
    query: usersDto.RewardDetailDto,
  ): Promise<{
    rows: RewardHistory[];
    page: number;
    count: number;
  }> {
    const { page = 1, limit = 10 } = params;
    const limitNumber = Number(limit);
    const offset = (page - 1) * limitNumber;

    const { userId, transaction } = query;

    const where: Record<string, unknown> = { user_id: userId };
    if (transaction) {
      where.reward_for = transaction;
    }

    const { rows, count } = await this.rewardRepository.findAndCountAll({
      where,
      limit: limitNumber,
      offset,
      include: [
        {
          model: Users,
          as: 'users',
          attributes: ['user_name'],
          required: true,
        },
        {
          model: Users,
          as: 'user_two_reward',
          attributes: ['user_name'],
          include: [{
            model: Wallets,
            as: 'wallets',
            attributes: ['wallet_address', 'wallet_name'],
            required: true
          }],
          required: true,
        },
      ],
      order: [['created_at', 'DESC']],
    });
    return { rows, page, count };
  }

  async usersRewardCount(query: usersDto.RewardDetailDto): Promise<{
    rows: RewardHistory[];
    count: number;
  }> {
    const { userId } = query;

    const where: Record<string, unknown> = {
      user_id: userId,
      completed_by_user_id: {
        [Op.ne]: userId,
      },
      reward_for: 'referral',
    };

    const { rows, count } = await this.rewardRepository.findAndCountAll({
      where,
      include: [
        {
          model: Users,
          as: 'users',
          attributes: ['code', 'id'],
          required: true,
        },
        {
          model: RewardEarningsHistory,
          as: 'rewardEarnings',
          required: true,
        },
      ],
      attributes: {
        include: [
          [
            Sequelize.literal(
              `(SELECT IFNULL(SUM(total_claimed_amount), 0) 
                FROM reward_total_earnings_history 
                WHERE user_id = RewardHistory.user_id)`,
            ),
            'total_withdrawals_completed',
          ],
          [
            Sequelize.literal(
              `(SELECT COUNT(*) 
                FROM reward_history 
                WHERE user_id = RewardHistory.user_id AND completed_by_user_id = RewardHistory.user_id AND reward_for = 'self')`,
            ),
            'self_count',
          ],
        ],
      },
      order: [['created_at', 'DESC']],
    });

    return { rows, count };
  }

  async userDetailCount(query: usersDto.RewardDetailDto): Promise<{
    // referral_link: string | null;
    code: string | null;
    send_receive_count: number;
    on_chain_swap_count: number;
    cross_chain_swap_count: number;
    buy_sell_count: number;
    total_user_reward_count: number;
    total_user_referral_count: number;
    total_unclaimed_amount: number;
    total_withdrawals_completed: number;
    self_count: number;
    referral_count: number;
    total_self_amount: number;
    total_referral_amount: number;
  }> {
    const { userId } = query;
    const filteredNftType = ['erc721', 'erc1155', 'bep1155'];
    const firstUser = await this.usersRepository.findOne({
      attributes: ['referral_count', 'referral_code', 'user_id'],
      where: { user_id: userId },
      order: [['created_at', 'DESC']],
      raw: true,
    });

    const findAllAddress = await this.walletsRepository.findAll({
      attributes: ['wallet_address'],
      where: { user_id: userId },
      group: ['wallet_address'],
      raw: true,
    });

    const walletAddresses = findAllAddress.map((addr) => addr.wallet_address);

    const transactionData: any = await this.transactionRepository.findOne({
      attributes: [
        'id',
        [
          Sequelize.literal(`
            (
              SELECT COUNT(*) 
              FROM trnx_histories AS th
              JOIN coins AS c ON th.coin_id = c.coin_id
              WHERE th.type IN ('deposit', 'withdraw')
                AND (
                  (th.from_adrs IN (${walletAddresses.map((addr) => `'${addr}'`).join(', ')})
                    OR th.to_adrs IN (${walletAddresses.map((addr) => `'${addr}'`).join(', ')}))
                )
                AND (
                  c.token_type NOT IN (${filteredNftType.map((type) => `'${type}'`).join(', ')})
                  OR c.token_type IS NULL
                )
            )
          `),
          'send_receive_count',
        ],
        [
          Sequelize.literal(`
            (SELECT COUNT(*) 
             FROM trnx_histories AS th
             JOIN coins AS c ON th.coin_id = c.coin_id
             WHERE th.type = 'swap' 
               AND (th.from_adrs IN (${walletAddresses.map((addr) => `'${addr}'`).join(', ')}) 
                 OR th.to_adrs IN (${walletAddresses.map((addr) => `'${addr}'`).join(', ')})))
          `),
          'on_chain_swap_count',
        ],
        [
          Sequelize.literal(`
            (SELECT COUNT(*) 
             FROM trnx_histories AS th
             JOIN coins AS c ON th.coin_id = c.coin_id
             WHERE th.type = 'cross_chain' 
               AND (th.from_adrs IN (${walletAddresses.map((addr) => `'${addr}'`).join(', ')}) 
                 OR th.to_adrs IN (${walletAddresses.map((addr) => `'${addr}'`).join(', ')})))
          `),
          'cross_chain_swap_count',
        ],
        [
          Sequelize.literal(`
            (SELECT COUNT(*) 
             FROM trnx_histories AS th
             JOIN coins AS c ON th.coin_id = c.coin_id
             WHERE th.type IN ('buy', 'sell')
               AND (th.from_adrs IN (${walletAddresses.map((addr) => `'${addr}'`).join(', ')}) 
                 OR th.to_adrs IN (${walletAddresses.map((addr) => `'${addr}'`).join(', ')})))
          `),
          'buy_sell_count',
        ],
        [
          Sequelize.literal(`
            (SELECT COUNT(*) 
             FROM reward_history AS rh 
             WHERE rh.user_id = ${userId}
             AND rh.status = 1
             LIMIT 1)
          `),
          'total_user_reward_count',
        ],
        [
          Sequelize.literal(`
            (SELECT COUNT(*) 
             FROM reward_total_earnings_history AS reh 
             WHERE reh.user_id = ${userId}
             AND reh.from_user_id != ${userId}
             LIMIT 1)
          `),
          'total_user_referral_count',
        ],
      ],
      where: {
        ...(walletAddresses.length > 0
          ? {
            [Op.or]: [
              { from_adrs: { [Op.in]: walletAddresses } },
              { to_adrs: { [Op.in]: walletAddresses } },
            ],
          }
          : {}),
      },
      order: [['created_at', 'DESC']],
      raw: true,
    });

    const rewardData = await this.rewardRepository.findAndCountAll({
      include: [
        {
          model: RewardEarningsHistory,
          as: 'rewardEarnings',
          required: true,
        },
      ],
      attributes: {
        include: [
          [
            Sequelize.literal(`
              (SELECT COALESCE(SUM(total_claimed_amount), 0) 
               FROM reward_total_earnings_history 
               WHERE user_id = ${userId} LIMIT 1)
            `),
            'total_withdrawals_completed',
          ],
          [
            Sequelize.literal(`
              (SELECT COALESCE(SUM(total_unclaimed_amount), 0) 
               FROM reward_total_earnings_history 
               WHERE user_id = ${userId})
            `),
            'total_unclaimed_amount',
          ],
          [
            Sequelize.literal(`
              (SELECT COUNT(*) FROM reward_history 
               WHERE user_id = ${userId} 
               AND completed_by_user_id = ${userId} 
               AND reward_for = 'self' LIMIT 1)
            `),
            'self_count',
          ],
          [
            Sequelize.literal(`
              (SELECT COUNT(*) FROM reward_history 
               WHERE user_id = ${userId} 
               AND completed_by_user_id NOT IN (${userId}) 
               AND reward_for = 'referral' LIMIT 1)
            `),
            'referral_count',
          ],
          [
            Sequelize.literal(`
              (SELECT COALESCE(SUM(amount), 0) FROM reward_history 
               WHERE user_id = ${userId} 
               AND completed_by_user_id = ${userId} 
               AND reward_for = 'self' LIMIT 1)
            `),
            'total_self_amount',
          ],
          [
            Sequelize.literal(`
              (SELECT COALESCE(SUM(amount), 0) FROM reward_history 
               WHERE user_id = ${userId} 
               AND completed_by_user_id NOT IN (${userId}) 
               AND reward_for = 'referral' LIMIT 1)
            `),
            'total_referral_amount',
          ],
        ],
      },
      where: {
        user_id: userId,
      },
      order: [['created_at', 'DESC']],
      raw: true,
    });

    const rewardRow = rewardData?.rows?.[0] as any;

    return {
      code: null,
      send_receive_count: transactionData?.send_receive_count ?? 0,
      on_chain_swap_count: transactionData?.on_chain_swap_count ?? 0,
      cross_chain_swap_count: transactionData?.cross_chain_swap_count ?? 0,
      buy_sell_count: transactionData?.buy_sell_count ?? 0,
      total_user_reward_count: transactionData?.total_user_reward_count ?? 0,
      total_user_referral_count:
        transactionData?.total_user_referral_count ?? 0,
      total_unclaimed_amount: rewardRow?.total_unclaimed_amount ?? 0,
      total_withdrawals_completed: rewardRow?.total_withdrawals_completed ?? 0,
      self_count: rewardRow?.self_count ?? 0,
      referral_count: rewardRow?.referral_count ?? 0,
      total_self_amount: rewardRow?.total_self_amount ?? 0,
      total_referral_amount: rewardRow?.total_referral_amount ?? 0,
    };
  }

  async getReferralUsers(
    params: usersDto.GetParamsRequestDto,
    query: usersDto.ReferralUserDto,
  ): Promise<{ rows: RewardEarningsHistory[]; page: number; count: number }> {
    const { page = 1, limit = 10 } = params;
    const limitNumber = Number(limit);
    const offset = (page - 1) * limitNumber;

    const { userId } = query;

    const where: Record<string, unknown> = {
      user_id: userId,
      from_user_id: {
        [Op.ne]: userId,
      },
    };

    const { rows, count } = await this.rewardEarningsHistory.findAndCountAll({
      where,
      include: [
        {
          model: Users,
          as: 'completedByUsers',
          attributes: ['user_id', 'user_name'],
        },
        {
          model: RewardHistory,
          as: 'rewardEarnings',
          // include: [
          //     {
          //         model: RewardSettings,
          //         as: "RewardHistorySetting",
          //         attributes: ['title']
          //     }
          // ],
          // where:{
          //     completed_by_user_id:{
          //         [Op.ne]: referee_id
          //     },
          //     status: RewardHistoryStatusEnum.APPROVED
          // },
          required: true,
        },
      ],
      nest: true,
      raw: true,
      limit: limitNumber,
      offset,

      // order: [['created_at', 'DESC']],
    });

    return { rows, page, count };
  }

  private buildBlockchainStatusFilter(
    blockChainStatus?: string | string[],
  ): Record<string, unknown> {
    if (
      !blockChainStatus ||
      (Array.isArray(blockChainStatus) && blockChainStatus.length === 0)
    ) {
      return {};
    }

    const statusArray = Array.isArray(blockChainStatus)
      ? blockChainStatus
      : [blockChainStatus];

    return {
      blockchain_status: {
        [Op.in]: statusArray,
      },
    };
  }

  async transactionHistory(
    params: usersDto.GetParamsRequestDto,
    query: usersDto.UsersTransactionDto,
  ): Promise<{ list: TrnxHistory[]; totalCount: number }> {
    const {
      userId,
      transactionType,
      network,
      asset,
      transaction,
      blockChainStatus,
      withdrawType,
    } = query;
    const { page = 1, limit = 10 } = params;
    let filteredNftType = [];
    const validatedPage = Math.max(page, 1);
    const validatedLimit = Math.max(limit, 1);
    const offset = (validatedPage - 1) * validatedLimit;
    const andConditions: any[] = [];
    // Fetch wallet addresses linked to userId
    const findAllAddress = await this.walletsRepository.findAll({
      attributes: ['wallet_address'],
      where: { user_id: userId },
      group: ['wallet_address'],
      raw: true,
    });

    const walletAddresses = findAllAddress.map((addr) => addr.wallet_address);

    // Transaction type
    if (transactionType === 'onChainSwap') {
      andConditions.push({ type: 'swap' });
    } else if (transactionType === 'crossChainSwap') {
      andConditions.push({ type: 'cross_chain' });
    } else if (transactionType === 'buySell') {
      andConditions.push({ type: { [Op.in]: ['buy', 'sell'] } });
    } else if (transactionType === 'sendRecieve') {
      // Always add type as an OR condition
      const orConditions: any[] = [];
      if (transaction?.length) {
        orConditions.push({ type: { [Op.in]: transaction } });
      } else {
        orConditions.push({ type: { [Op.in]: ['deposit', 'withdraw'] } });
      }

      // Adding req_type condition as part of the OR group
      if (withdrawType?.length) {
        orConditions.push({ req_type: { [Op.in]: withdrawType } });
      }

      if (orConditions.length) {
        andConditions.push({ [Op.or]: orConditions });
      }
      filteredNftType = ['erc721', 'erc1155', 'bep1155'];
    }

    // Address filter
    if (walletAddresses.length > 0) {
      andConditions.push({
        [Op.or]: [
          { from_adrs: { [Op.in]: walletAddresses } },
          { to_adrs: { [Op.in]: walletAddresses } },
        ],
      });
    }

    // Blockchain status, network, etc.
    const blockChainFilter = this.buildBlockchainStatusFilter(blockChainStatus);
    if (Object.keys(blockChainFilter).length) {
      andConditions.push(blockChainFilter);
    }

    const networkFilter = this.buildNetworkFilter(network);
    if (Object.keys(networkFilter).length) {
      andConditions.push(networkFilter);
    }

    // Combine all conditions
    const where = andConditions.length > 0 ? { [Op.and]: andConditions } : {};

    // Asset filter
    const assetFilter = this.buildAssetFilter(asset);

    // Execute query
    const { rows: transactions, count } =
      await this.transactionRepository.findAndCountAll({
        where,
        limit: validatedLimit,
        offset,
        order: [['created_at', 'DESC']],
        include: [
          {
            model: Coins,
            as: 'coin',
            attributes: [
              'coin_name',
              'coin_symbol',
              'is_token',
              'coin_image',
              'token_type',
            ],
            required: true,
            where: {
              [Op.and]: [
                {
                  [Op.or]: [
                    { token_type: { [Op.notIn]: filteredNftType } },
                    { token_type: null },
                  ],
                },
                assetFilter,
              ],
            },
          },
        ],
        raw: true,
      });

    return { list: transactions, totalCount: count };
  }

  private buildTransactionTypeFilter(
    transactionType?: string,
  ): Record<string, unknown> {
    if (!transactionType) {
      return {};
    }

    // Normalize input
    const normalizedType = transactionType.trim().toLowerCase();

    if (normalizedType === 'onchainswap') {
      return { type: { [Op.eq]: 'swap' } };
    } else if (normalizedType === 'crosschainswap') {
      return { type: { [Op.eq]: 'cross_chain' } };
    } else if (normalizedType === 'buysell') {
      return { type: { [Op.in]: ['buy', 'sell'] } };
    } else if (normalizedType === 'sendrecieve') {
      return { type: { [Op.in]: ['deposit', 'withdraw'] } };
    } else {
      return {}; // Default empty object if no match
    }
  }

  private buildNetworkFilter(network?: number[] | number) {
    if (!network) return {};
    return Array.isArray(network) && network.length > 0 ? { coin_family: { [Op.in]: network } } : {};
  }

  private buildAssetFilter(asset?: string): Record<string, unknown> {
    if (!asset) return {};
    return { token_type: { [Op.like]: `%${asset}%` } };
  }
  private buildTransactionCategoryFilter(
    transaction?: string[],
  ): Record<string, any> {
    if (!transaction || transaction.length === 0) return {};

    const withdrawReqTypes = ['externalwithdraw', 'internalwithdraw'];
    const txns = transaction.map((t) => t.toLowerCase());

    const filters: any[] = [];

    const directTypes = txns.filter((t) => !withdrawReqTypes.includes(t));
    if (directTypes.length > 0) {
      filters.push({ type: { [Op.in]: directTypes } });
    }

    const specialReqTypes = txns.filter((t) => withdrawReqTypes.includes(t));
    if (specialReqTypes.length > 0) {
      filters.push({
        [Op.and]: [
          { type: 'withdraw' },
          { req_type: { [Op.in]: specialReqTypes } },
        ],
      });
    }

    return filters.length === 1 ? filters[0] : { [Op.or]: filters };
  }


  private buildWhereClause(
    query: usersDto.GetUsersDetailsDto,
  ): WhereOptions<Users> {
    const { fromDate, toDate, search, network } = query;

    const where: WhereOptions<Users> = {};

    // Apply date range filter if both dates are provided
    if (fromDate && toDate) {
      this.applyDateRangeFilter(where, fromDate, toDate);
    }

    // Apply search filter if search term is provided
    if (search && search.trim()) {
      this.applySearchFilter2(where, search.trim());
    }

    // Apply network filter if network is provided
    if (network && network !== undefined) {
      const networkFilter = this.buildNetworkFilterForAttributes(network);
      if (networkFilter) {
        const existsSubquery = Sequelize.literal(`
              EXISTS (
                SELECT 1 FROM wallets w
                WHERE w.user_id = Users.user_id
                  ${networkFilter}
              )
            `);
        where[Op.and] = [existsSubquery];
      }
    }

    return where;
  }

  private applySearchFilter2(
    where: WhereOptions<Users>,
    search?: string,
  ): void {
    if (search) {
      where[Op.or] = [
        // { wallet_name: { [Op.like]: `%${search}%` } },
        // { default_wallet_address: { [Op.like]: `%${search}%` } },
        Sequelize.literal(`EXISTS (
          SELECT 1 
          FROM wallets w 
          WHERE w.user_id = Users.user_id 
          AND (
            w.wallet_address LIKE '%${search}%'
            OR w.wallet_name LIKE '${search}%'
          )
        )`),
      ];
    }
  }

  private applySearchFilter(where: WhereOptions<Users>, search?: string): void {
    if (search) {
      // where[Op.or] = [
      //   { user_name: { [Op.like]: `%${search}%` } },
      //   // { default_wallet_address: { [Op.like]: `${search}` } },
      // ];
    }
  }

  private applyTimePeriodFilter(
    where: WhereOptions<Users>,
    timePeriod: string,
  ): void {
    const now = new Date();
    const startOfToday = new Date(now.setHours(0, 0, 0, 0));
    const startOfYesterday = new Date(startOfToday);
    startOfYesterday.setDate(startOfToday.getDate() - 1);

    const timePeriods: Record<string, () => Date> = {
      day: () => startOfToday, // From today’s midnight
      yesterday: () => startOfYesterday, // From yesterday’s midnight
      week: () => new Date(now.setDate(now.getDate() - 7)),
      month: () => new Date(now.setMonth(now.getMonth() - 1)),
      three_months: () => new Date(now.setMonth(now.getMonth() - 3)),
      six_months: () => new Date(now.setMonth(now.getMonth() - 6)),
      year: () => new Date(now.setFullYear(now.getFullYear() - 1)),
      all: () => undefined, // No filter applied
    };

    const from = timePeriods[timePeriod]?.() ?? null;

    if (from) {
      where['created_at'] = { [Op.gte]: from };
    } else if (!timePeriods[timePeriod]) {
      throw new Error('Invalid timePeriod value.');
    }
  }

  private buildFilters(query: usersDto.UsersDownloadDto): WhereOptions<Users> {
    const { search, fromDate, toDate, timePeriod, network } = query;
    const where: WhereOptions<Users> = {};

    this.applySearchFilter(where, search);

    if (timePeriod) {
      this.applyTimePeriodFilter(where, timePeriod);
    }

    if (fromDate && toDate) {
      this.applyDateRangeFilter(where, fromDate, toDate);
    }

    // Only apply private_key and wallet check if network is passed
    if (network) {
      // where.private_key = { [Op.not]: null };

      const networkFilter = this.buildNetworkFilterForAttributes(network);
      if (networkFilter) {
        const existsSubquery = Sequelize.literal(`
            EXISTS (
              SELECT 1 FROM wallets w
              WHERE w.user_id = Users.user_id
                ${networkFilter}
              )
            `);
        where[Op.and] = [...(where[Op.and] || []), existsSubquery];
      }
    }

    return where;
  }

  private applyDateRangeFilter(
    where: WhereOptions<Users>,
    fromDate: string,
    toDate: string,
  ): void {
    const from = new Date(`${fromDate}`);
    const to = new Date(`${toDate} 23:59:59`);

    if (from > to) {
      throw new Error('The "fromDate" must be earlier than "toDate".');
    }

    where['created_at'] = {
      [Op.between]: [from, to],
    };
  }

  private buildSorting(query: any): Order {
    const { order = 'DESC', dateOrder } = query;

    // if (dateOrder === 'TRUE') {
    return [['created_at', order]];
    // }

    // Sort by combined evm_portfolio_bal + wallets_total_balance
    // return [
    //   [
    //     Sequelize.literal(`
    //       (
    //         SELECT IFNULL(SUM(TRUNCATE(CAST(w.balance AS DECIMAL(30,18)) * cm.value, 8)), 0)
    //         FROM wallets w
    //         JOIN coins c ON w.coin_id = c.coin_id
    //         JOIN coin_price_in_fiats cm ON c.coin_id = cm.coin_id
    //         WHERE w.user_id = Users.user_id
    //           AND cm.fiat_type = 'USD'
    //           AND w.coin_family IN (${Object.values(COIN_FAMILY).join(',')})
    //     )`),
    //     order,
    //   ],
    // ];
  }

  private excelTransactionHistoryDownload(
    users: TrnxHistory[],
  ): ExcelJS.Workbook {
    const columnMapping = [
      { columnName: 'Type', dataKey: 'type' },
      { columnName: 'Date Time', dataKey: 'created_at' },
      { columnName: 'From Address', dataKey: 'from_adrs' },
      { columnName: 'To Address', dataKey: 'to_adrs' },
      { columnName: 'Crypto Amount', dataKey: 'amount' },
      { columnName: 'Fiat Amount', dataKey: 'fiat_price' },
      { columnName: 'Hash', dataKey: 'tx_id' },
      { columnName: 'Blockchain Status', dataKey: 'blockchain_status' },
    ];

    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('trnx_history');

    worksheet.columns = columnMapping.map((col) => ({
      header: col.columnName,
      key: col.dataKey,
      width: 30,
    }));

    users.forEach((user) => {
      const row = columnMapping.reduce((acc, col) => {
        acc[col.dataKey] = user[col.dataKey];
        return acc;
      }, {});
      worksheet.addRow(row);
    });

    return workbook;
  }

  private generateExcelWorkbook(users: Users[]): ExcelJS.Workbook {
    const columnMapping = [
      { columnName: 'Wallet Name', dataKey: 'wallet_name' },
      { columnName: 'Wallet Address', dataKey: 'wallet_address' },
      { columnName: 'Wallet Balance', dataKey: 'wallets_total_balance' },
      { columnName: 'Date', dataKey: 'created_at' },
    ];

    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('Users');

    worksheet.columns = columnMapping.map((col) => ({
      header: col.columnName,
      key: col.dataKey,
      width: 30,
    }));

    users.forEach((user) => {
      const row = columnMapping.reduce((acc, col) => {
        acc[col.dataKey] = user.get(col.dataKey);
        return acc;
      }, {});
      worksheet.addRow(row);
    });

    return workbook;
  }

  async transactionHistoryDownload(
    query: usersDto.UsersTransactionDto,
  ): Promise<ExcelJS.Workbook> {
    const { userId, transactionType, network, asset } = query;
    const findAllAddress = await this.walletsRepository.findAll({
      attributes: ['wallet_address'],
      where: { user_id: userId },
      group: ['wallet_address'],
      raw: true,
    });

    const walletAddresses = findAllAddress.map((addr) => addr.wallet_address);
    const andConditions: any[] = [];
    // Address filter
    if (walletAddresses.length > 0) {
      andConditions.push({
        [Op.or]: [
          { from_adrs: { [Op.in]: walletAddresses } },
          { to_adrs: { [Op.in]: walletAddresses } },
        ],
      });
    }
    const where: Record<string, unknown> = {
      // ...(userId && { user_id: { [Op.eq]: userId } }),
      ...this.buildTransactionTypeFilter(transactionType),
      ...this.buildNetworkFilter(network),
      ...(walletAddresses.length > 0 && {
        [Op.or]: [
          { from_adrs: { [Op.in]: walletAddresses } },
          { to_adrs: { [Op.in]: walletAddresses } },
        ],
      }),
    };
    const assetFilter = this.buildAssetFilter(asset);
    const { rows: transactions } =
      await this.transactionRepository.findAndCountAll({
        where,
        order: [['created_at', 'DESC']],
        include: [
          {
            model: Coins,
            as: 'coin',
            attributes: [
              'coin_name',
              'coin_symbol',
              'is_token',
              'coin_image',
              'token_type',
            ],
            required: true,
            where: {
              // token_type: { [Op.eq]: null },
              ...assetFilter,
            },
          },
        ],
        raw: true,
      });

    return this.excelTransactionHistoryDownload(transactions);
  }

  async userDownloads(query: any): Promise<ExcelJS.Workbook> {
    const where = this.buildFilters(query);
    let includeWhere: WhereOptions<Wallets> = {};
    if (query.search) {
      includeWhere = {
        [Op.or]: [
          { wallet_name: { [Op.like]: `%${query.search}%` } },
          { wallet_address: { [Op.like]: `${query.search}` } },
        ],
      }
    }
    const order = this.buildOrderClause(query);
    const network = query.network;
    // Dynamically generate attributes based on network
    const attributes = this.getUserAttributes(network);
    // Fetch users with dynamic attributes
    const users = await this.fetchUsers(where, order, attributes, includeWhere);
    console.log("users", users);
    return this.generateExcelWorkbook(users);
  }

  private calculateBalance(wallet) {
    const balance = parseFloat(wallet.balance) || 0;
    const currentPrice =
      parseFloat(wallet.coins?.coins_markets?.value) || 0;
    const totalBalance = balance * currentPrice;
    const evmPortfolioBal = parseFloat(wallet.users?.evm_portfolio_bal) || 0;

    return { totalBalance, evmPortfolioBal };
  }

  async fetchWalletDetails(
    userId: number,
    network?: number[] | number,
  ): Promise<{
    combinedResults: unknown[];
    totalBalance: number;
    evmPortfolioBalSum: number;
  }> {
    const commonAttributes = this.getCommonAttributes();
    const includesWithNetwork = this.getCommonIncludes(network);
    const includesWithoutNetwork = this.getCommonIncludes();

    // Fetch wallet data with and without the network condition
    const [userTokenQuery, userTokenQuery2] = await Promise.all([
      this.fetchWalletData(
        userId,
        [0, 1],
        commonAttributes,
        includesWithNetwork,
      ),
      this.fetchWalletData(
        userId,
        [0, 1],
        commonAttributes,
        includesWithoutNetwork,
      ),
    ]);

    const { totalBalance, evmPortfolioBalSum } = this.processWalletData(
      userTokenQuery2,
      true,
    );

    return {
      combinedResults: [...userTokenQuery],
      totalBalance,
      evmPortfolioBalSum,
    };
  }

  private getCommonAttributes(): string[] {
    return ['user_id', 'balance', 'wallet_name', 'wallet_address'];
  }

  private getCommonIncludes(network?: number[] | number): any[] {
    return [
      {
        model: Users,
        as: 'users',
        required: true,
        attributes: ['user_name', 'referral_code', 'referral_count'],
      },
      {
        model: Coins,
        as: 'coins',
        required: true,
        attributes: [
          'coin_family',
          'is_token',
          'coin_image',
          'coin_name',
          'token_type',
        ],
        where: {
          ...(Array.isArray(network) && network.length > 0
            ? {
              coin_family: {
                [Op.in]: network,
              },
            }
            : {}),
          // coin_status: STATUS.COMMON_STATUS.TRUE, 
          // is_token: 1,
        },
        include: [
          {
            model: CoinsMarkets,
            as: 'coins_markets',
            required: true,
            where: { fiat_type: 'usd' },
            attributes: ['value'],
          },
        ],
      },
    ];
  }

  private async fetchWalletData(
    userId: number,
    isToken: number | number[],
    commonAttributes: string[],
    includes: any[],
  ): Promise<any[]> {
    return Wallets.findAll({
      where: {
        user_id: userId,
        // status: 'active',
      },
      include: includes.map((include) => {
        if (include.as === 'coins') {
          return {
            ...include,
            where: {
              ...include.where,
              coin_status: 1
              // is_token: Array.isArray(isToken) ? { [Op.in]: isToken } : isToken,
              // is_token: 0,
            },
          };
        }
        return include;
      }),
      attributes: [
        ...commonAttributes,
        [
          Sequelize.literal(
            `(balance * (SELECT value FROM coin_price_in_fiats WHERE fiat_type = 'usd' LIMIT 1))`,
          ),
          'usd_balance',
        ],
      ],
      group: ['Wallets.wallet_id', 'coins.coin_id'],
      order: [['balance', 'DESC']],
    });
  }

  private processWalletData(
    walletData: { balance: string; users?: { evm_portfolio_bal?: string } }[],
    isToken: boolean,
  ) {
    const processedData = walletData.map((wallet) => ({
      wallet,
      ...this.calculateBalance(wallet),
      isToken,
    }));

    // const totalBalance = walletData.reduce((sum, wallet) => {
    //   const balance = parseFloat(wallet.balance) || 0;
    //   return sum + balance;
    // }, 0);
    const totalBalance = walletData.reduce((sum, wallet) => {
      const { totalBalance } = this.calculateBalance(wallet);
      return sum + totalBalance;
    }, 0);

    const evmPortfolioBalSum = walletData.reduce((sum, wallet) => {
      const evmPortfolioBal = parseFloat(wallet.users?.evm_portfolio_bal) || 0;
      return sum + evmPortfolioBal;
    }, 0);

    return { processedData, totalBalance, evmPortfolioBalSum };
  }

  async getAssetsDetail(
    userId: number,
    network?: number[] | number,
  ): Promise<{
    combinedResults: unknown[];
    totalBalance: number;
    evmPortfolioBalSum: number;
  }> {
    try {
      const commonAttributes = [
        'user_id',
        'balance',
        'wallet_name',
        'wallet_address',
      ];

      const commonIncludes = [
        {
          model: Users,
          as: 'users',
          required: true,
          attributes: ['user_name'],
        },
        {
          model: Coins,
          as: 'coins',
          required: true,
          attributes: [
            'coin_family',
            'is_token',
            'coin_image',
            'coin_name',
            'token_type',
          ],
          where: {
            ...(Array.isArray(network) && network.length > 0 ? { coin_family: { [Op.in]: network } } : {}),
            coin_status: STATUS.COMMON_STATUS.TRUE,
          },
          include: [
            {
              model: CoinsMarkets,
              as: 'coins_markets',
              required: true,
              where: { fiat_type: 'usd' },
              attributes: ['value'],
            },
          ],
        },
      ];

      const [userTokenQuery] = await Promise.all([
        this.fetchWalletData(userId, 1, commonAttributes, commonIncludes),
      ]);

      const { processedData, totalBalance, evmPortfolioBalSum } =
        this.processWalletData(userTokenQuery, true);

      return {
        combinedResults: [...processedData],
        totalBalance,
        evmPortfolioBalSum,
      };
    } catch (error) {
      throw new Error(`Failed to fetch wallet details: ${error.message}`);
    }
  }

  async getUniqueUsers(
    param: ParamsRequestDtoForGet,
  ): Promise<{ list: any[]; totalCount: number }> {
    const { limit, page } = param;

    const { rows: users, count } = await this.devicesRepository.findAndCountAll(
      {
        limit: +limit,
        offset: (+page - 1) * +limit,
        attributes: ['user_id', 'device_token'],
        distinct: true,
        include: [
          {
            model: Users,
            required: true,
            attributes: { exclude: ['password', 'private_key'] },
          },
        ],
      },
    );

    return { list: users, totalCount: count };
  }
}
