import { Inject } from '@nestjs/common';
import { Op, WhereOptions, Sequelize } from 'sequelize';
import TrnxHistory from 'src/common/databases/mysql/entities/trnx_history.entity';
import Coins from 'src/common/databases/mysql/entities/coins.entity';
import Wallets from 'src/common/databases/mysql/entities/wallets.entity';
import {
  DownloadCsvFile,
  GetParamsRequestDto,
} from '../transaction-history/transaction-history.dto';
import { GetNftListDto } from './nft-transaction.dto';
import * as ExcelJS from 'exceljs';
import { TRANSACTION_REPOSITORY, WALLETS_REPOSITORY } from 'src/constants';

export class NftListService {
  constructor(
    @Inject(TRANSACTION_REPOSITORY)
    private readonly transactionHistoryRepository: typeof TrnxHistory,
    @Inject(WALLETS_REPOSITORY)
    private readonly walletsRepository: typeof Wallets,
  ) {}

  async getAllNftList(
    filters: GetNftListDto,
    param: GetParamsRequestDto,
  ): Promise<{ list: TrnxHistory[]; totalCount: number }> {
    const {
      type,
      nftType,
      fromDate,
      toDate,
      network,
      blockchainStatus,
      search,
      orderBy,
      sortingField,
    } = filters;
    const { page, limit } = param;

    const validatedPage = Math.max(page, 1);
    const validatedLimit = Math.max(limit, 1);

    const offSet = (validatedPage - 1) * validatedLimit;
    const filteredNftType =
      nftType == undefined ? ['erc721', 'erc1155', 'bep1155'] : nftType;

    const where: Record<string, any> = {
      ...this.buildTypeFilter(type),
      ...this.buildNetworkFilter(network),
      ...this.buildDateFilter(fromDate, toDate),
      ...this.buildBlockChainStatusFilter(blockchainStatus),
      ...this.buildSearchFilter(search),
    };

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
                        WHERE w.wallet_address = from_address
                        LIMIT 1
                      )`),
              'from_user_id',
            ],
            [
              Sequelize.literal(`(
                        SELECT w.user_id
                        FROM wallets w
                        WHERE w.wallet_address = to_address
                        LIMIT 1
                      )`),
              'to_user_id',
            ],
          ],
        },
        include: [
          {
            model: Coins,
            as: 'coin',
            attributes: [
              'coin_name',
              'coin_symbol',
              'is_token',
              'coin_image',
              'token_standard',
            ],
            required: true,
            where: {
              ...(filteredNftType || search
                ? {
                    [Op.or]: [
                      ...(filteredNftType && filteredNftType.length > 0
                        ? [{ token_standard: { [Op.in]: filteredNftType } }]
                        : []),
                      ...(search
                        ? [{ coin_name: { [Op.like]: `%${search}%` } }]
                        : []),
                    ],
                  }
                : {}),
            },
          },
        ],
        raw: true,
      });
    // const groupedTransactions = this.groupByDate(transactions);

    return { list: transactions, totalCount: count };
  }

  private buildSearchFilter(search?: string): Record<string, any> {
    if (!search) {
      return {};
    }

    return {
      [Op.or]: [
        { from_address: { [Op.like]: `%${search}%` } },
        { to_address: { [Op.like]: `%${search}%` } },
        { tx_hash: { [Op.like]: `%${search}%` } },
      ],
    };
  }
  private applyTimePeriodFilter(
    where: WhereOptions<TrnxHistory>,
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
  async nftTransactionDownload(
    query: DownloadCsvFile,
  ): Promise<ExcelJS.Workbook> {
    const { fromDate, toDate, search, network, timePeriod } = query;
    const where: Record<string, any> = {
      ...this.buildNetworkFilter(network),
      ...this.buildSearchFilter(search),
    };
    if (timePeriod) {
      this.applyTimePeriodFilter(where, timePeriod);
    } else if (fromDate || toDate) {
      Object.assign(where, this.buildDateFilter(fromDate, toDate));
    }
    const transactions = await this.fetchTransactions(where);
    return this.generateExcelWorkbook(transactions);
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
            'token_standard',
          ],
          required: true,
          where: {
            token_standard: {
              [Op.in]: filteredNftType,
            },
          },
        },
      ],
    });
  }

  private generateExcelWorkbook(transactions: TrnxHistory[]): ExcelJS.Workbook {
    const columnMapping = [
      { columnName: 'User ID', dataKey: 'user_id' },
      { columnName: 'Transaction Type', dataKey: 'type' },
      { columnName: 'From Address', dataKey: 'from_address' },
      { columnName: 'To Address', dataKey: 'to_address' },
      { columnName: 'Transaction Hash', dataKey: 'tx_hash' },
      { columnName: 'Amount', dataKey: 'amount' },
      { columnName: 'Blockchain Status', dataKey: 'blockchain_status' },
      { columnName: 'Transaction Fee', dataKey: 'trnx_fee' },
      { columnName: 'Fiat Value', dataKey: 'fiat_value' },
      { columnName: 'Coin Name', dataKey: 'coin.coin_name' },
      { columnName: 'Coin Symbol', dataKey: 'coin.coin_symbol' },
      { columnName: 'Nft Type', dataKey: 'coin.token_standard' },
      { columnName: 'Created At', dataKey: 'created_at' },
    ];
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('Transaction History');
    worksheet.columns = columnMapping.map((col) => ({
      header: col.columnName,
      key: col.dataKey,
      width: 25,
    }));

    transactions.forEach((transaction) => {
      const row = columnMapping.reduce((acc, col) => {
        acc[col.dataKey] = col.dataKey.includes('.')
          ? col.dataKey
              .split('.')
              .reduce((obj, key) => (obj ? obj[key] : ''), transaction)
          : transaction[col.dataKey];
        return acc;
      }, {});

      worksheet.addRow(row);
    });

    return workbook;
  }

  private buildBlockChainStatusFilter(blockchain_status?: string | string[]) {
    if (!blockchain_status) return {};
    if (Array.isArray(blockchain_status)) {
      return { blockchain_status: { [Op.in]: blockchain_status } };
    }
    return {
      blockchain_status: blockchain_status,
    };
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
    if (!network) return {};
    if (Array.isArray(network)) {
      return { coin_family: { [Op.in]: network } };
    }
    return { coin_family: network };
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
}
