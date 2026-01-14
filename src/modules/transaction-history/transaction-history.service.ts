import { TIME_PERIOD_NEW } from './../../constants/enums';
import { Inject } from '@nestjs/common';
import TrnxHistory from 'src/common/databases/mysql/entities/trnx_history.entity';
import { TRANSACTION_REPOSITORY, WALLETS_REPOSITORY } from 'src/constants';
import {
  DownloadCsvFile,
  GetParamsRequestDto,
  GetTransactionDto,
  // TimePeriod,
} from './transaction-history.dto';
import { Writable } from 'stream';
import { Op, WhereOptions, Sequelize } from 'sequelize';
import * as Utilies from '../../helpers/utilies.service';
import Coins from 'src/common/databases/mysql/entities/coins.entity';
import { Wallets } from '../../common/databases/mysql/entities/wallets.entity';
import * as ExcelJS from 'exceljs';
import * as CM from 'src/constants';
import { Response as ExpressResponse } from 'express';
import Nfts from 'src/common/databases/mysql/entities/nfts.entity';
import CoinsMarkets from 'src/common/databases/mysql/entities/coins_markets.entity';
type TimePeriod =
  (typeof CM.STATUS.TIME_PERIOD_NEW)[keyof typeof CM.STATUS.TIME_PERIOD_NEW];

export class TransactionHistoryService {
  constructor(
    @Inject(TRANSACTION_REPOSITORY)
    private readonly transactionHistoryRepository: typeof TrnxHistory,
    @Inject(WALLETS_REPOSITORY)
    private readonly walletsRepository: typeof Wallets,
  ) { }

  private buildBlockChainStatusFilter(
    statuses?: string[],
  ): Record<string, any> {
    if (!statuses || statuses.length === 0) return {};

    return {
      blockchain_status: {
        [Op.in]: statuses,
      },
    };
  }

  async getAllTransactions(
    filters: GetTransactionDto,
    param: GetParamsRequestDto,
  ): Promise<{ list: TrnxHistory[]; totalCount: number }> {
    const {
      type,
      timePeriod,
      toDate,
      fromDate,
      network,
      search,
      orderBy = 'DESC',
      sortingField = 'created_at',
      searchField,
      blockChainStatus,
      pageType,
    } = filters;

    const { page, limit } = param;
    const validatedPage = Math.max(page, 1);
    const validatedLimit = Math.max(limit, 1);
    const offSet = (validatedPage - 1) * validatedLimit;
    const filteredNftType = ['erc721', 'erc1155', 'bep1155'];
    const where: Record<string, any> = {
      ...this.buildTypeFilter(type),
      ...this.buildNetworkFilter(network),
      ...this.buildDateFilter(fromDate, toDate, timePeriod),
      ...this.buildListSearchFilter(searchField, search),
      ...this.buildBlockChainStatusFilter(blockChainStatus),
    };
    console.log('whereCondition::::', where);
    let addInclude: any = []
    if (pageType === 'crypto') {
      console.log('pageType:::: >>', pageType);

      addInclude = [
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
            token_type: {
              [Op.or]: [{ [Op.notIn]: filteredNftType }, { [Op.eq]: null }],
            },
          },
          include: [
            {
              model: CoinsMarkets,
              as: 'coins_markets',
              attributes: ['value', 'coin_symbol'],
              // required: true,
              where: {
                fiat_type: 'USD',
              },
            },
          ],
        },
      ];
    } else if (pageType === 'nft') {
      addInclude = [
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
            token_type: {
              [Op.or]: [{ [Op.in]: ['erc721', 'erc1155', 'bep1155', 'spl'] }, { [Op.eq]: null }],
            },
          },
          include: [{
            model: Nfts,
            as: 'nfts',
            attributes: [
              'id',
              'token_id',
              'name',
              'symbol',
              'image',
              'contract_type',
              'coin_family',
              'amount',
              'status'
            ],
            required: true,

          }]
        },
      ];
    }
    const { rows: transactions, count } =
      await this.transactionHistoryRepository.findAndCountAll({
        where,
        limit: validatedLimit,
        offset: offSet,
        order: [[sortingField, orderBy]],
        attributes: {
          exclude: [
            'gas_estimate',
            'gas_price',
            'nonce',
            'to_coin_id',
            'to_coin_amount',
            'is_reward',
          ],
          include: [
            [
              Sequelize.literal(`(
                SELECT w.user_id
                FROM wallets w
                WHERE w.wallet_address = from_adrs
                LIMIT 1
              )`),
              'from_user_id',
            ],
            [
              Sequelize.literal(`(
                SELECT w.user_id
                FROM wallets w
                WHERE w.wallet_address = to_adrs
                LIMIT 1
              )`),
              'to_user_id',
            ],
          ],
        },
        include: addInclude,
        // [
        //   {
        //     model: Coins,
        //     as: 'coin',
        //     attributes: [
        //       'coin_name',
        //       'coin_symbol',
        //       'is_token',
        //       'coin_image',
        //       'token_type',
        //     ],
        //     required: true,
        //     where: {
        //       token_type: {
        //         [Op.or]: [{ [Op.notIn]: filteredNftType }, { [Op.eq]: null }],
        //       },
        //     },
        //   },
        // {
        //   model: Wallets,
        //   as: 'fromWallet',
        //   attributes: [],
        //   required: false,
        //   where: Sequelize.where(
        //     Sequelize.col('fromWallet.wallet_address'),
        //     '=',
        //     Sequelize.col('TrnxHistory.from_address'),
        //   ),
        // },
        // {
        //   model: Wallets,
        //   as: 'toWallet',
        //   attributes: [],
        //   required: false,
        //   where: Sequelize.where(
        //     Sequelize.col('toWallet.wallet_address'),
        //     '=',
        //     Sequelize.col('TrnxHistory.to_address'),
        //   ),
        // },
        // ],
        nest: true,
      });

    return { list: transactions, totalCount: count };
  }

  private buildListSearchFilter(
    searchField?: 'from_adrs' | 'to_adrs',
    search?: string,
  ): Record<string, unknown> {
    if (!search) {
      return {};
    }

    const conditions: Record<string, unknown>[] = [
      { tx_hash: { [Op.like]: `%${search}%` } }, // always include tx_hash
    ];

    if (searchField) {
      conditions.push({
        [searchField]: { [Op.like]: `%${search}%` },
      });
    }

    return {
      [Op.or]: conditions,
    };
  }

  private buildSearchFilter(search?: string): Record<string, any> {
    if (!search) {
      return {};
    }

    return {
      [Op.or]: [
        { from_adrs: { [Op.like]: `%${search}%` } },
        { to_adrs: { [Op.like]: `%${search}%` } },
      ],
    };
  }

  async transactionsDownloadStream(
    body: DownloadCsvFile,
    res: ExpressResponse,
  ): Promise<void> {
    const { fromDate, toDate, search, network, timePeriod } = body;

    const where: Record<string, any> = {
      ...this.buildDateFilter(fromDate, toDate),
      ...this.buildNetworkFilter(network),
      ...this.buildSearchFilter(search),
    };
    if (timePeriod) {
      this.applyTimePeriodFilter(where, timePeriod);
    } else if (fromDate || toDate) {
      Object.assign(where, this.buildDateFilter(fromDate, toDate));
    }
    const transactions = await this.fetchTransactions(where);

    // Set headers for file download
    res.setHeader(
      'Content-Type',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    );
    res.setHeader(
      'Content-Disposition',
      'attachment; filename="transaction-history.xlsx"',
    );

    const workbook = new ExcelJS.stream.xlsx.WorkbookWriter({
      stream: res as unknown as Writable,
    });

    const worksheet = workbook.addWorksheet('Transaction History');

    worksheet.columns = [
      { header: 'User ID', key: 'user_id', width: 25 },
      { header: 'Transaction Type', key: 'type', width: 20 },
      { header: 'From Address', key: 'from_address', width: 40 },
      { header: 'To Address', key: 'to_address', width: 40 },
      { header: 'Transaction Hash', key: 'tx_id', width: 45 },
      { header: 'Amount', key: 'amount', width: 15 },
      // { header: 'Coin Family', key: 'coin_family', width: 20 },
      { header: 'Blockchain Status', key: 'blockchain_status', width: 20 },
      { header: 'Transaction Fee', key: 'trnx_fee', width: 15 },
      { header: 'Fiat Value', key: 'fiat_value', width: 15 },
      { header: 'Coin Name', key: 'coin.coin_name', width: 20 },
      { header: 'Coin Symbol', key: 'coin.coin_symbol', width: 20 },
      { header: 'Created At', key: 'created_at', width: 25 },
    ];

    for (const txn of transactions) {
      worksheet
        .addRow({
          user_id: txn.user_id,
          type: txn.type,
          from_address: txn.from_adrs,
          to_address: txn.to_adrs,
          tx_id: txn.tx_id,
          amount: txn.amount,
          // coin_family: txn.coin_family,
          blockchain_status: txn.blockchain_status,
          trnx_fee: txn.tx_fee,
          fiat_value: txn.fiat_price,
          'coin.coin_name': txn.coin?.coin_name || '', // optional chaining
          'coin.coin_symbol': txn.coin?.coin_symbol || '',
          created_at: txn.created_at,
        })
        .commit();
    }

    worksheet.commit();
    await workbook.commit();
  }
  // private applyTimePeriodFilter(
  //   where: WhereOptions<TrnxHistory>,
  //   timePeriod: string,
  // ): void {
  //   const now = new Date();
  //   const startOfToday = new Date(now.setHours(0, 0, 0, 0));
  //   const startOfYesterday = new Date(startOfToday);
  //   startOfYesterday.setDate(startOfToday.getDate() - 1);

  //   const timePeriods: Record<string, () => Date> = {
  //     day: () => startOfToday, // From today's midnight
  //     yesterday: () => startOfYesterday, // From yesterday's midnight
  //     week: () => new Date(now.setDate(now.getDate() - 7)),
  //     month: () => new Date(now.setMonth(now.getMonth() - 1)),
  //     three_months: () => new Date(now.setMonth(now.getMonth() - 3)),
  //     six_months: () => new Date(now.setMonth(now.getMonth() - 6)),
  //     year: () => new Date(now.setFullYear(now.getFullYear() - 1)),
  //     all: () => undefined, // No filter applied
  //   };

  //   const from = timePeriods[timePeriod]?.() ?? null;

  //   if (from) {
  //     where['created_at'] = { [Op.gte]: from };
  //   } else if (!timePeriods[timePeriod]) {
  //     throw new Error('Invalid timePeriod value.');
  //   }
  // }

  private applyTimePeriodFilter(
    where: WhereOptions<TrnxHistory>,
    timePeriod: string,
  ): void {
    const now = new Date();

    const utcMidnight = (date: Date): Date =>
      new Date(
        Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()),
      );

    const todayStart = utcMidnight(now);
    const todayEnd = new Date(todayStart);
    todayEnd.setUTCDate(todayEnd.getUTCDate() + 1);

    const yesterdayStart = new Date(todayStart);
    yesterdayStart.setUTCDate(todayStart.getUTCDate() - 1);
    const yesterdayEnd = todayStart;

    const timePeriods: Record<string, () => { from: Date; to?: Date }> = {
      day: () => ({ from: todayStart, to: todayEnd }),
      yesterday: () => ({ from: yesterdayStart, to: yesterdayEnd }),
      week: () => ({
        from: new Date(
          Date.UTC(
            now.getUTCFullYear(),
            now.getUTCMonth(),
            now.getUTCDate() - 7,
          ),
        ),
      }),
      month: () => ({
        from: new Date(
          Date.UTC(
            now.getUTCFullYear(),
            now.getUTCMonth() - 1,
            now.getUTCDate(),
          ),
        ),
      }),
      three_months: () => ({
        from: new Date(
          Date.UTC(
            now.getUTCFullYear(),
            now.getUTCMonth() - 3,
            now.getUTCDate(),
          ),
        ),
      }),
      six_months: () => ({
        from: new Date(
          Date.UTC(
            now.getUTCFullYear(),
            now.getUTCMonth() - 6,
            now.getUTCDate(),
          ),
        ),
      }),
      year: () => ({
        from: new Date(
          Date.UTC(
            now.getUTCFullYear() - 1,
            now.getUTCMonth(),
            now.getUTCDate(),
          ),
        ),
      }),
      all: () => ({ from: undefined }),
    };

    const range = timePeriods[timePeriod]?.();
    if (!range) throw new Error('Invalid timePeriod value.');

    if (range.from && range.to) {
      where['created_at'] = {
        [Op.gte]: range.from,
        [Op.lt]: range.to,
      };
    } else if (range.from) {
      where['created_at'] = {
        [Op.gte]: range.from,
      };
    }
  }

  private groupByDate(
    transactions: TrnxHistory[],
  ): Record<string, TrnxHistory[]> {
    return transactions.reduce(
      (acc, transaction) => {
        const transactionDate = transaction.created_at
          .toISOString()
          .split('T')[0];

        if (!acc[transactionDate]) {
          acc[transactionDate] = [];
        }

        acc[transactionDate].push(transaction);
        return acc;
      },
      {} as Record<string, TrnxHistory[]>,
    );
  }

  private groupByDuplicateDates(
    transactions: TrnxHistory[],
  ): { date: string; count: number }[] {
    // Step 1: Group transactions by date with counts
    const dateCounts = transactions.reduce(
      (acc, transaction) => {
        const transactionDate = transaction.created_at
          .toISOString()
          .split('T')[0];

        if (!acc[transactionDate]) {
          acc[transactionDate] = 0;
        }
        acc[transactionDate] += 1;

        return acc;
      },
      {} as Record<string, number>,
    );

    // Step 2: Filter for duplicate dates (count > 1)
    return (
      Object.entries(dateCounts)
        // eslint-disable-next-line @typescript-eslint/no-unused-vars
        .filter(([_, count]) => count > 1) // Keep only duplicate dates
        .map(([date, count]) => ({ date, count }))
    );
  }

  private groupByDateAndAmountWithRepeats(
    transactions: TrnxHistory[],
  ): { date: string; transactions: TrnxHistory[] }[] {
    return transactions.reduce(
      (acc, transaction) => {
        const transactionDate = transaction.created_at
          .toISOString()
          .split('T')[0];

        // Find an existing group for the same date
        const existingGroup = acc.find(
          (group) => group.date === transactionDate,
        );

        if (existingGroup) {
          existingGroup.transactions.push(transaction);
        } else {
          acc.push({ date: transactionDate, transactions: [transaction] });
        }

        return acc;
      },
      [] as { date: string; transactions: TrnxHistory[] }[],
    );
  }

  private async fetchTransactions(
    where: WhereOptions<TrnxHistory>,
  ): Promise<Array<TrnxHistory>> {
    const filteredNftType = ['erc721', 'erc1155', 'bep1155'];

    return await this.transactionHistoryRepository.findAll({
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
            token_type: {
              [Op.or]: [{ [Op.notIn]: filteredNftType }, { [Op.eq]: null }],
            },
          },
        },
      ],
    });
  }

  private buildTypeFilter(type?: string | string[]) {
    if (!type) return {};

    const reqTypes = ['externalwithdraw', 'internalwithdraw'];

    if (Array.isArray(type)) {
      const [types, reqTypesFiltered] = type.reduce(
        ([t, r], item) =>
          reqTypes.includes(item) ? [t, [...r, item]] : [[...t, item], r],
        [[], []] as [string[], string[]],
      );

      const conditions: any[] = [];

      if (types.length) {
        conditions.push({ type: { [Op.in]: types } });
      }

      if (reqTypesFiltered.length) {
        conditions.push({
          type: 'withdraw',
          req_type: { [Op.in]: reqTypesFiltered },
        });
      }

      return conditions.length > 1
        ? { [Op.or]: conditions }
        : conditions[0] || {};
    }

    // Single string
    if (reqTypes.includes(type)) {
      return {
        type: 'withdraw',
        req_type: type,
      };
    }

    return { type: type };
  }

  private buildNetworkFilter(network?: number | number[]) {
    if (!network) return {}; // nothing to filter

    if (Array.isArray(network) && network.length > 0) {
      return {
        coin_family: { [Op.in]: network },
      };
    }
    return {}; // fallback to safe return
  }

  private buildDateFilter(
    fromDate?: string,
    toDate?: string,
    timePeriod?: TimePeriod,
  ) {
    const dateFilter: Record<string, any> = {};
    const createdAt: Record<symbol, Date> = {};

    // Handle specific date range filtering
    if (fromDate && !toDate) {
      const startOfDay = new Date(`${fromDate}T00:00:00.000Z`);
      const endOfDay = new Date(`${fromDate}T23:59:59.999Z`);

      createdAt[Op.gte] = startOfDay;
      createdAt[Op.lte] = endOfDay;
    } else if (!fromDate && toDate) {
      const endOfDay = new Date(`${toDate}T23:59:59.999Z`);

      createdAt[Op.lte] = endOfDay;
    } else if (fromDate && toDate) {
      const from = new Date(`${fromDate}T00:00:00.000Z`);
      const to = new Date(`${toDate}T23:59:59.999Z`);

      createdAt[Op.gte] = from;
      createdAt[Op.lte] = to;
    }

    // Override with timePeriod if provided (this takes precedence)
    if (timePeriod && timePeriod !== CM.STATUS.TIME_PERIOD.ALL) {
      this.applyTimePeriodFilter(dateFilter, timePeriod);
    }

    if (Reflect.ownKeys(createdAt).length > 0) {
      dateFilter.created_at = createdAt;
    }

    return dateFilter;
  }
}
