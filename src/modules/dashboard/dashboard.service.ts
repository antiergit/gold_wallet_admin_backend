import { Inject } from '@nestjs/common';
import * as CM from 'src/constants';
import TrnxHistory from 'src/common/databases/mysql/entities/trnx_history.entity';
import {
  GetNewlyAddedUserFilter,
  GetParamsRequestDto,
  GetTransactionDataDto,
  RecentTransactionsDto,
} from './dashboard.dto';
import { col, fn, literal, Op, QueryTypes, Sequelize } from 'sequelize';
import { AppsFlyerService } from 'src/helpers/appsFlyer.service';
import RewardHistory from 'src/common/databases/mysql/entities/reward_history.entity';
import Users from 'src/common/databases/mysql/entities/users.entity';
import Devices from 'src/common/databases/mysql/entities/devices.entity';
import Wallets from 'src/common/databases/mysql/entities/wallets.entity';
import CoinsMarkets from 'src/common/databases/mysql/entities/coins_markets.entity';
import { endOfDay, endOfMonth, startOfDay, startOfMonth } from "date-fns";

interface Rewards {
  totalReferral: number;
  totalReferee: number;
}
export class DashboardService {
  constructor(
    @Inject(CM.SEQUELIZE) private sequelize: Sequelize,
    @Inject(CM.TRANSACTION_REPOSITORY)
    private readonly trnxHistory: typeof TrnxHistory,
    @Inject(CM.WALLETS_REPOSITORY)
    private readonly walletRepository: typeof Wallets,
    private readonly appsflyerService: AppsFlyerService,
    @Inject(CM.REWARD_REPOSITORY)
    private readonly rewardHisotry: typeof RewardHistory,
    @Inject(CM.USERS_REPOSITORY)
    private readonly usersRepository: typeof Users,
    @Inject(CM.DEVICES_REPOSITORY)
    private readonly devicesRepository: typeof Devices,
  ) {}

  getDateCondition(
    filter: string,
    alias = '',
    useWhere = false,
    rawOnly = false,
  ): string {
    const prefix = alias ? `${alias}.` : '';

    const conditions: Record<string, string> = {
      day: `DATE(${prefix}created_at) = CURDATE()`,
      yesterday: `DATE(${prefix}created_at) = CURDATE() - INTERVAL 1 DAY`,
      week: `${prefix}created_at >= CURDATE() - INTERVAL 6 DAY AND ${prefix}created_at < CURDATE() + INTERVAL 1 DAY`,
      month: `${prefix}created_at >= NOW() - INTERVAL 1 MONTH`,
      year: `${prefix}created_at >= NOW() - INTERVAL 1 YEAR`,
      all: `1=1`,
      none: '', // 🛠️ add this line to prevent undefined
    };

    const base = conditions[filter];

    if (!base) return ''; // fallback if filter is unknown

    if (filter === 'all') return rawOnly ? '' : useWhere ? 'WHERE 1=1' : '';

    if (rawOnly) return base;
    return useWhere ? `WHERE ${base}` : `AND ${base}`;
  }

  async transactionVolume(
    filter: 'day' | 'yesterday' | 'week' | 'month' | 'year' | 'all' | 'none',
    fromDate?: string,
    toDate?: string,
  ): Promise<Record<string, number>> {
    let baseDateCondition = '';
    console.log('baseDateCondition: ', filter, fromDate, toDate);

    // If fromDate and toDate provided, build custom date condition
    if (fromDate && toDate) {
      baseDateCondition = `created_at >= '${fromDate}' AND created_at <= '${toDate}'`;
    } else {
      baseDateCondition = this.getDateCondition(filter, '', false, true);
    }
    console.log('baseDateCondition: ', baseDateCondition);

    const transactionTypes = [
      ['deposit', 'DEPOSIT'],
      ['withdraw', 'WITHDRAW'],
      ['buy', 'BUY'],
      ['sell', 'SELL'],
      ['cross_chain', 'CROSS_CHAIN'],
      ['swap', 'SWAP'],
      ['dapp', 'DAPP'],
      // ['buy_changelly', 'BUY_CHANGELLY'],
      // ['buy_onoff', 'BUY_ON_OFF_RAMP'],
      // ['sell_changelly', 'SELL_CHANGELLY'],
      // ['sell_onoff', 'SELL_ON_OFF_RAMP'],
    ];

    // Define req_type based transaction types and their corresponding aliases
    const reqTypeBased = [
      {
        key: 'INTERNAL_WITHDRAW',
        condition: `type = 'withdraw' AND req_type = 'APP' AND status = '${CM.STATUS.TRANSACTION_STATUS.COMPLETED}' AND blockchain_status = '${CM.STATUS.BLOCKCHAIN_STATUS.CONFIRMED}'`,
      },
      {
        key: 'EXTERNAL_WITHDRAW',
        condition: `type = 'withdraw' AND req_type != 'APP' AND status = '${CM.STATUS.TRANSACTION_STATUS.COMPLETED}' AND blockchain_status = '${CM.STATUS.BLOCKCHAIN_STATUS.CONFIRMED}'`,
      },
    ];

    // Construct attributes array by flattening the transactionTypes and reqTypeBased arrays
    const attributes: [any, string][] = [
      // Use `any` here to avoid type errors
      ...transactionTypes.map(
        ([label, alias]) =>
          [
            literal(
              `SUM(CASE WHEN type = '${label}' AND status = '${CM.STATUS.TRANSACTION_STATUS.COMPLETED}' AND blockchain_status = '${CM.STATUS.BLOCKCHAIN_STATUS.CONFIRMED}' THEN TRUNCATE(fiat_price, 8) ELSE 0 END)`,
            ),
            alias,
          ] as [any, string],
      ),
      ...reqTypeBased.map(
        ({ key, condition }) =>
          [
            literal(
              `SUM(CASE WHEN ${condition} THEN TRUNCATE(fiat_price, 8) ELSE 0 END)`,
            ),
            key,
          ] as [any, string],
      ),
    ];

    // Execute the query with the appropriate conditions and raw results
    const transactionSumsQuery = this.trnxHistory.findOne({
      attributes,
      where: Sequelize.literal(baseDateCondition),
      raw: true,
    });

    // Fetch the results from the query
    const transactionSums = await transactionSumsQuery;

    // Return the result, ensuring numbers are parsed correctly
    return {
      ...(transactionSums
        ? Object.fromEntries(
            Object.entries(transactionSums).map(([key, val]) => [
              key,
              Number(val) || 0,
            ]),
          )
        : {}),
    };
  }

  async walletsTotalBalance(
    filter: 'day' | 'yesterday' | 'week' | 'month' | 'year' | 'all' | 'none',
    fromDate?: string,
    toDate?: string,
  ): Promise<Record<string, number>> {
    return this.getWalletStats(filter, fromDate, toDate);
  }

  async graphTotalBalance(filter: GetTransactionDataDto) {
    const { timePeriod } = filter;

    const { dateFormat, interval } = this.getTimePeriodData(timePeriod);

    if (!dateFormat || !interval) {
      throw new Error('Invalid filter range');
    }

    const whereCondition = this.buildWhereCondition(filter, interval);

    const results = await this.trnxHistory.findAll({
      where: whereCondition,
      group: [fn('DATE_FORMAT', col('created_at'), dateFormat)],
      order: [[fn('DATE_FORMAT', col('created_at'), dateFormat), 'ASC']],
      raw: true,
    });

    return results;
  }

  private async getWalletStatsGroupedByHourToday(): Promise<
    Record<string, number>
  > {
    const now = new Date();
    const todayStart = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate(),
    );
    const todayStartStr = todayStart
      .toISOString()
      .slice(0, 19)
      .replace('T', ' ');
    const nowStr = now.toISOString().slice(0, 19).replace('T', ' ');

    const query = `
      SELECT
        DATE_FORMAT(w.created_at, "%Y-%m-%d %H:%i:%s") AS label,
        IFNULL(SUM(TRUNCATE(w.balance * cm.value, 8)), 0) AS value
      FROM wallets w
      JOIN coins c ON w.coin_id = c.coin_id
      JOIN coin_price_in_fiats cm ON c.coin_id = cm.coin_id
      WHERE w.created_at BETWEEN '${todayStartStr}' AND '${nowStr}'
        AND cm.fiat_type = 'usd'
      GROUP BY label
      ORDER BY label ASC
    `;

    const results = (await this.sequelize.query(query, {
      type: QueryTypes.SELECT,
    })) as { label: string; value: number }[];

    return this.convertToLabelMap(results);
  }

  private fillTimeSeries(
    data: { label: string; value: number }[],
    count: number,
    startDate?: Date,
  ): Record<string, number> {
    const result: Record<string, number> = {};

    for (let i = 0; i < count; i++) {
      const labelDate = new Date(startDate ?? new Date());
      labelDate.setHours(startDate?.getHours() ?? 0);
      labelDate.setMinutes(0, 0, 0);
      labelDate.setHours(labelDate.getHours() + i);

      const labelStr = labelDate.toISOString().slice(0, 13) + ':00:00';

      const matched = data.find((item) => item.label === labelStr);
      result[labelStr] = matched ? matched.value : 0;
    }

    return result;
  }

  private async getWalletStatsGroupedByHourYesterday(): Promise<
    Record<string, number>
  > {
    const today = new Date();

    // Get yesterday's date
    const yesterday = new Date(today);
    yesterday.setDate(today.getDate() - 1); // Move to the previous day

    // Set the start time to 00:00:00 of yesterday
    const startDate = new Date(yesterday.setHours(0, 0, 0, 0));

    // Set the end time to 12:00:00 PM of yesterday
    const endDate = new Date(yesterday.setHours(12, 0, 0, 0));

    // Format the date range for the query
    const startDateFormatted =
      startDate.toISOString().slice(0, 10) + 'T00:00:00';
    const endDateFormatted = endDate.toISOString().slice(0, 10) + 'T12:00:00';

    const query = `
      SELECT
        DATE_FORMAT(w.created_at, "%Y-%m-%d %H:%i:%s") AS label,
        IFNULL(SUM(TRUNCATE(w.balance * cm.value, 8)), 0) AS value
      FROM wallets w
      JOIN coins c ON w.coin_id = c.coin_id
      JOIN coin_price_in_fiats cm ON c.coin_id = cm.coin_id
      WHERE w.created_at BETWEEN '${startDateFormatted}' AND '${endDateFormatted}'
        AND cm.fiat_type = 'usd'
      GROUP BY label
      ORDER BY label ASC
    `;

    const results = (await this.sequelize.query(query, {
      type: QueryTypes.SELECT,
    })) as { label: string; value: number }[];

    return this.convertToLabelMap(results);
  }

  private convertToLabelMap(
    data: { label: string; value: number }[],
  ): Record<string, number> {
    const result: Record<string, number> = {};
    for (const { label, value } of data) {
      result[label] = Number(value);
    }
    return result;
  }

  private async getWalletStatsGroupedBy(
    unit: 'DAY' | 'MONTH',
    count: number,
  ): Promise<Record<string, number>> {
    const groupExpr = 'DATE_FORMAT(w.created_at, "%Y-%m")';
    const labelExpr = 'DATE_FORMAT(w.created_at, "%Y-%m")';

    const query = `
      SELECT
        ${labelExpr} as label,
        IFNULL(SUM(TRUNCATE(w.balance * cm.value, 8)), 0) AS value
      FROM wallets w
      JOIN coins c ON w.coin_id = c.coin_id
      JOIN coin_price_in_fiats cm ON c.coin_id = cm.coin_id
      WHERE w.created_at >= DATE_FORMAT(DATE_SUB(CURDATE(), INTERVAL ${count - 1} MONTH), '%Y-%m-01')
        AND cm.fiat_type = 'usd'
      GROUP BY ${groupExpr}
      ORDER BY ${groupExpr} ASC
    `;

    const results = (await this.sequelize.query(query, {
      type: QueryTypes.SELECT,
    })) as { label: string; value: number }[];

    const actualData = this.convertToLabelMap(results);

    // 🔁 Dynamically build past N months
    const filledData: Record<string, number> = {};
    const now = new Date();
    for (let i = count - 1; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const label = `${d.getFullYear()}-${(d.getMonth() + 1).toString().padStart(2, '0')}`;
      filledData[label] = actualData[label] ?? 0;
    }

    return filledData;
  }

  async getGraphStats(
    filter: 'day' | 'yesterday' | 'week' | 'month' | 'year' | 'all',
  ): Promise<Record<string, number>> {
    switch (filter) {
      case 'day':
        return this.getWalletStatsGroupedByHourToday();

      case 'yesterday':
        return this.getWalletStatsGroupedByHourYesterday();

      case 'week':
        return this.getWalletStatsGroupedByLastWeek();

      case 'year':
        return this.getWalletStatsGroupedBy('MONTH', 12);

      case 'month':
        return this.getWalletStatsGroupedByMonth();
      case 'all':
        return this.getWalletStatsGroupedAllTime();
      default:
        return this.getWalletStatsGroupedBy('MONTH', 6);
    }
  }

  private async getWalletStatsGroupedAllTime(): Promise<
    Record<string, number>
  > {
    // Query to fetch data for all time (from 2020 to the present)
    const query = `
      SELECT
        YEAR(w.created_at) AS year, 
        IFNULL(SUM(TRUNCATE(w.balance * cm.value, 8)), 0) AS value
      FROM wallets w
      JOIN coins c ON w.coin_id = c.coin_id
      JOIN coin_price_in_fiats cm ON c.coin_id = cm.coin_id
      WHERE cm.fiat_type = 'usd'
        AND w.coin_family NOT IN ('eth', 'bnb', 'arb', 'avax', 'base', 'mnt', 'pol')
      GROUP BY year
      ORDER BY year ASC
    `;

    const results = (await this.sequelize.query(query, {
      type: QueryTypes.SELECT,
    })) as { year: string; value: number }[];

    // Modify results to match the expected structure
    const formattedResults = results.map((result) => ({
      label: result.year, // Change 'year' to 'label'
      value: result.value,
    }));

    return this.convertToLabelMap(formattedResults);
  }

  async getWalletStatsGroupedByMonth(): Promise<Record<string, number>> {
    const today = new Date();

    // Calculate 30 days ago from today
    const startDate = new Date(today);
    startDate.setDate(today.getDate() - 29); // Includes today + 29 days back = 30 days total

    // Format the dates as YYYY-MM-DD
    const startDateStr = startDate.toISOString().split('T')[0];
    const endDateStr = today.toISOString().split('T')[0];

    // Execute the query with the calculated date range
    const query = `
      SELECT
        DATE_FORMAT(w.created_at, "%Y-%m-%d") AS label, 
        IFNULL(SUM(TRUNCATE(w.balance * cm.value, 8)), 0) AS value
      FROM wallets w
      JOIN coins c ON w.coin_id = c.coin_id
      JOIN coin_price_in_fiats cm ON c.coin_id = cm.coin_id
      WHERE DATE(w.created_at) BETWEEN '${startDateStr}' AND '${endDateStr}'
        AND cm.fiat_type = 'usd'
        AND w.coin_family NOT IN ('eth', 'bnb', 'arb', 'avax', 'base', 'mnt', 'pol')
      GROUP BY label
      ORDER BY label ASC
    `;

    const results = (await this.sequelize.query(query, {
      type: QueryTypes.SELECT,
    })) as { label: string; value: number }[];

    return this.convertToLabelMap(results);
  }

  async getWalletStatsGroupedByLastWeek(): Promise<Record<string, number>> {
    const today = new Date();

    // Start date: 6 days before today
    const startDate = new Date(today);
    startDate.setDate(today.getDate() - 6);
    const startDateStr = startDate.toISOString().split('T')[0]; // Format: YYYY-MM-DD

    // End date: tomorrow (to include full day of today)
    const tomorrow = new Date(today);
    tomorrow.setDate(today.getDate() + 1);
    const tomorrowStr = tomorrow.toISOString().split('T')[0]; // Format: YYYY-MM-DD

    const query = `
      SELECT
        DATE_FORMAT(w.created_at, "%Y-%m-%d") AS label, 
        IFNULL(SUM(TRUNCATE(w.balance * cm.value, 8)), 0) AS value
      FROM wallets w
      JOIN coins c ON w.coin_id = c.coin_id
      JOIN coin_price_in_fiats cm ON c.coin_id = cm.coin_id
      WHERE w.created_at >= '${startDateStr}' AND w.created_at < '${tomorrowStr}'
        AND cm.fiat_type = 'usd'
        AND w.coin_family NOT IN ('eth', 'bnb', 'arb', 'avax', 'base', 'mnt', 'pol')
      GROUP BY label
      ORDER BY label ASC
    `;

    const results = (await this.sequelize.query(query, {
      type: QueryTypes.SELECT,
    })) as { label: string; value: number }[];

    return this.convertToLabelMap(results);
  }

  private async getWalletStats(
    filter: 'day' | 'yesterday' | 'week' | 'month' | 'year' | 'all' | 'none',
    fromDate?: string,
    toDate?: string,
  ): Promise<Record<string, number>> {
    let walletsDateCondition = '';
    let userDateCondition = '';

    if (fromDate && toDate) {
      // Sanitize or format dates here if needed (e.g., with dayjs)
      walletsDateCondition = `w.created_at >= '${fromDate}' AND w.created_at <= '${toDate}'`;
      userDateCondition = `users.created_at >= '${fromDate}' AND users.created_at <= '${toDate}'`;
    } else {
      walletsDateCondition = this.getDateCondition(filter, 'w', true);
      userDateCondition = this.getDateCondition(filter, 'users', true);
    }

    const walletStatsQuery = this.sequelize.query(
      // `
      //   SELECT
      //     IFNULL(SUM(TRUNCATE(w.balance * cm.value, 8)), 0) AS WALLETS_TOTAL_BALANCE,
      //     (
      //       SELECT IFNULL(SUM(TRUNCATE(evm_portfolio_bal, 8)), 0)
      //       FROM users
      //       WHERE (is_evm_balance_exclude != 'enabled' OR is_evm_balance_exclude IS NULL)
      //       ${userDateCondition ? `AND ${userDateCondition.replace(/^WHERE\s+/, '')}` : ''}
      //     ) AS EVM_TOTAL_USERS_BALANCE
      //   FROM wallets w
      //   JOIN coins c ON w.coin_id = c.coin_id
      //   JOIN coin_price_in_fiats cm ON c.coin_id = cm.coin_id
      //   WHERE cm.fiat_type = 'usd'        
      //     ${walletsDateCondition ? `AND ${walletsDateCondition.replace(/^WHERE\s+/, '')}` : ''}
      // `,
      `
      SELECT
        IFNULL(SUM(TRUNCATE(w.balance * cm.value, 8)), 0) AS WALLETS_TOTAL_BALANCE
      FROM wallets w
      JOIN coins c ON w.coin_id = c.coin_id
      JOIN coin_price_in_fiats cm ON c.coin_id = cm.coin_id
      WHERE cm.fiat_type = 'usd'
        ${walletsDateCondition ? `AND ${walletsDateCondition.replace(/^WHERE\s+/, '')}` : ''}
    `,
      { type: QueryTypes.SELECT },
    );

    const [walletStatsRaw] = (await walletStatsQuery) as [Record<string, any>];
    return Object.fromEntries(
      Object.entries(walletStatsRaw || {}).map(([key, val]) => [
        key,
        Number(val) || 0,
      ]),
    );
  }

  private getTransactionTypes() {
    return [
      {
        key: 'deposit',
        condition: `type = 'deposit' AND status = '${CM.STATUS.TRANSACTION_STATUS.COMPLETED}' AND blockchain_status = '${CM.STATUS.BLOCKCHAIN_STATUS.CONFIRMED}'`,
      },
      {
        key: 'withdraw',
        condition: `type = 'withdraw' AND status = '${CM.STATUS.TRANSACTION_STATUS.COMPLETED}' AND blockchain_status = '${CM.STATUS.BLOCKCHAIN_STATUS.CONFIRMED}'`,
      },
      {
        key: 'internalwithdraw',
        condition: `type = 'withdraw' AND req_type = 'APP' AND status = '${CM.STATUS.TRANSACTION_STATUS.COMPLETED}' AND blockchain_status = '${CM.STATUS.BLOCKCHAIN_STATUS.CONFIRMED}'`,
      },
      {
        key: 'externalwithdraw',
        condition: `type = 'withdraw' AND req_type != 'APP' AND status = '${CM.STATUS.TRANSACTION_STATUS.COMPLETED}' AND blockchain_status = '${CM.STATUS.BLOCKCHAIN_STATUS.CONFIRMED}'`,
      },
      {
        key: 'cross_chain',
        condition: `type = 'cross_chain' AND status = '${CM.STATUS.TRANSACTION_STATUS.COMPLETED}' AND blockchain_status = '${CM.STATUS.BLOCKCHAIN_STATUS.CONFIRMED}'`,
      },
      {
        key: 'buy',
        condition: `type = 'buy' AND status = '${CM.STATUS.TRANSACTION_STATUS.COMPLETED}' AND blockchain_status = '${CM.STATUS.BLOCKCHAIN_STATUS.CONFIRMED}'`,
      },
      {
        key: 'sell',
        condition: `type = 'sell' AND status = '${CM.STATUS.TRANSACTION_STATUS.COMPLETED}' AND blockchain_status = '${CM.STATUS.BLOCKCHAIN_STATUS.CONFIRMED}'`,
      },
      {
        key: 'dapp',
        condition: `type = 'dapp' AND status = '${CM.STATUS.TRANSACTION_STATUS.COMPLETED}' AND blockchain_status = '${CM.STATUS.BLOCKCHAIN_STATUS.CONFIRMED}'`,
      },
      {
        key: 'swap',
        condition: `type = 'swap' AND status = '${CM.STATUS.TRANSACTION_STATUS.COMPLETED}' AND blockchain_status = '${CM.STATUS.BLOCKCHAIN_STATUS.CONFIRMED}'`,
      },
    ];
  }

  async transactionDataVolume(
    filter: 'day' | 'yesterday' | 'week' | 'month' | 'year' | 'all',
  ): Promise<Record<string, Record<string, number>>> {
    const filterConditions = {
      day: {
        condition: `AND created_at >= NOW() - INTERVAL 1 DAY`,
        groupBy: Sequelize.fn('HOUR', Sequelize.col('created_at')),
      },
      yesterday: {
        condition: `AND DATE(created_at) = CURDATE() - INTERVAL 1 DAY`,
        groupBy: Sequelize.fn('HOUR', Sequelize.col('created_at')),
      },
      week: {
        condition: `AND created_at >= CURDATE() - INTERVAL 6 DAY AND created_at < CURDATE() + INTERVAL 1 DAY`,
        groupBy: Sequelize.fn('DAYNAME', Sequelize.col('created_at')),
      },
      month: {
        condition: `AND created_at >= NOW() - INTERVAL 1 MONTH`,
        groupBy: Sequelize.fn('DATE', Sequelize.col('created_at')),
      },
      year: {
        condition: `AND created_at >= NOW() - INTERVAL 1 YEAR`,
        groupBy: Sequelize.fn('MONTHNAME', Sequelize.col('created_at')),
      },
      all: { condition: ``, groupBy: null },
    };

    const { condition, groupBy } =
      filterConditions[filter] || filterConditions.all;

    const sumAttributes = this.getTransactionTypes().map(({ key, condition }) =>
      Sequelize.literal(
        `SUM(CASE WHEN ${condition} THEN TRUNCATE(fiat_price, 8) ELSE 0 END) AS total${key.charAt(0).toUpperCase() + key.slice(1)}Amount`,
      ),
    );

    const attributes: any = groupBy
      ? [[groupBy, 'timePeriod'], ...sumAttributes]
      : sumAttributes;

    const totals: any = await this.trnxHistory.findAll({
      attributes,
      where: Sequelize.literal(`1 ${condition}`),
      ...(groupBy && { group: ['timePeriod'] }),
      raw: true,
    });

    return totals.reduce((acc: any, row: any) => {
      const timeKey = row.timePeriod || 'all';
      acc[timeKey] = this.getTransactionTypes().reduce((obj, { key }) => {
        const resultKey = `total${key.charAt(0).toUpperCase() + key.slice(1)}Amount`;
        obj[resultKey] = Number(row[resultKey]) || 0;
        return obj;
      }, {});
      return acc;
    }, {});
  }

  async getTransactionData(filter: GetTransactionDataDto) {
    const { timePeriod } = filter;

    const { dateFormat, interval } = this.getTimePeriodData(timePeriod);

    if (!dateFormat || !interval) {
      throw new Error('Invalid filter range');
    }
    const whereCondition = this.buildWhereCondition(filter, interval);

    const attributes = this.buildAttributes(dateFormat, filter);

    const results = await this.trnxHistory.findAll({
      attributes: attributes,
      where: whereCondition,
      group: [fn('DATE_FORMAT', col('created_at'), dateFormat)],
      order: [[fn('DATE_FORMAT', col('created_at'), dateFormat), 'ASC']],
      raw: true,
    });

    return results;
  }
  private getTimePeriodData(timePeriod: string): {
    dateFormat: string;
    interval: string;
  } {
    const timePeriodMap = {
      [CM.STATUS.TIME_PERIOD_NEW.DAY]: {
        dateFormat: '%Y-%m-%d %H:00:00',
        interval: '1 DAY',
      },
      [CM.STATUS.TIME_PERIOD_NEW.YESTERDAY]: {
        dateFormat: '%Y-%m-%d %H:00:00',
        interval: '1 DAY',
        offset: '-1 DAY',
      },
      [CM.STATUS.TIME_PERIOD_NEW.WEEK]: {
        dateFormat: '%Y-%m-%d',
        interval: '1 WEEK',
      },
      [CM.STATUS.TIME_PERIOD_NEW.MONTH]: {
        dateFormat: '%Y-%m-%d',
        interval: '1 MONTH',
      },
      [CM.STATUS.TIME_PERIOD_NEW.YEAR]: {
        dateFormat: '%Y-%m',
        interval: '1 YEAR',
      },
      [CM.STATUS.TIME_PERIOD_NEW.ALL]: {
        dateFormat: '%Y',
        interval: 'ALL',
      },
    };

    return (
      timePeriodMap[timePeriod || CM.STATUS.TIME_PERIOD.ONE_WEEK] || {
        dateFormat: '',
        interval: '',
      }
    );
  }

  private buildWhereCondition(filter: GetTransactionDataDto, interval: string) {
    const { type, toDate, fromDate, network } = filter;
    const currentYear = new Date().getFullYear();

    // Start with default range
    let createdAtCondition: any =
      interval === 'ALL'
        ? {
            [Op.between]: [
              new Date('2024-01-01T00:00:00'),
              new Date(`${currentYear}-12-31T23:59:59`),
            ],
          }
        : {
            [Op.gte]: literal(`NOW() - INTERVAL ${interval}`),
          };

    // Override with fromDate / toDate if provided
    if (fromDate || toDate) {
      createdAtCondition = {};
      if (fromDate) createdAtCondition[Op.gte] = new Date(fromDate);
      if (toDate) createdAtCondition[Op.lte] = new Date(toDate);
    }

    const whereCondition: any = {
      created_at: createdAtCondition,
      status: CM.STATUS.TRANSACTION_STATUS.COMPLETED,
      blockchain_status: CM.STATUS.BLOCKCHAIN_STATUS.CONFIRMED,
    };

    const excludedTypes = ['internalWithdraw', 'externalWithdraw'];

    if (type) {
      if (Array.isArray(type)) {
        const filteredTypes = type.filter((t) => !excludedTypes.includes(t));
        const typesWithWithdraw = [...new Set([...filteredTypes, 'withdraw'])]; // Add 'withdraw' statically
        if (typesWithWithdraw.length > 0) {
          whereCondition.type = { [Op.in]: typesWithWithdraw };
        }
      } else if (!excludedTypes.includes(type)) {
        whereCondition.type =
          type === 'withdraw' ? type : { [Op.in]: ['withdraw', type] };
      }
    } else {
      // If no type is provided, include 'withdraw' by default
      whereCondition.type = 'withdraw';
    }

    if (network) {
      whereCondition.coin_family = {
        [Op.in]: Array.isArray(network) ? network : [network],
      };
    }

    return whereCondition;
  }

  private buildAttributes(dateFormat: string, filter: GetTransactionDataDto) {
    const { type } = filter;

    const transactionTypes = [
      'buy',
      'sell',
      'approve',
      'internal',
      'swap',
      'smartcontractinteraction',
      'deposit',
      'withdraw', // Added 'withdraw' here
      'dapp',
      'cross_chain',
    ];

    const reqTypeBased = [
      {
        key: 'internalWithdraw',
        condition: `type = 'withdraw' AND req_type = 'APP' AND status = '${CM.STATUS.TRANSACTION_STATUS.COMPLETED}' AND blockchain_status = '${CM.STATUS.BLOCKCHAIN_STATUS.CONFIRMED}'`,
      },
      {
        key: 'externalWithdraw',
        condition: `type = 'withdraw' AND req_type != 'APP' AND status = '${CM.STATUS.TRANSACTION_STATUS.COMPLETED}' AND blockchain_status = '${CM.STATUS.BLOCKCHAIN_STATUS.CONFIRMED}'`,
      },
    ];

    const attributes: any[] = [
      [fn('DATE_FORMAT', col('created_at'), dateFormat), 'time_group'],
    ];

    const selectedTypes = Array.isArray(type) ? type : [type];

    // Handle standard transaction types
    transactionTypes.forEach((t) => {
      if (selectedTypes.includes(t)) {
        attributes.push([
          fn(
            'SUM',
            literal(
              `CASE WHEN type = '${t}' THEN TRUNCATE(fiat_price, 8) ELSE 0 END`,
            ),
          ),
          t,
        ]);
      } else {
        attributes.push([literal('NULL'), t]);
      }
    });

    // Handle special reqTypeBased types
    reqTypeBased.forEach(({ key, condition }) => {
      if (selectedTypes.includes(key)) {
        attributes.push([
          fn(
            'SUM',
            literal(
              `CASE WHEN ${condition} THEN TRUNCATE(fiat_price, 8) ELSE 0 END`,
            ),
          ),
          key,
        ]);
      } else {
        attributes.push([literal('NULL'), key]);
      }
    });

    return attributes;
  }

  async getInstallUninstallApps(): Promise<any> {
    const result = await this.appsflyerService.fetchInAppEventData();
    return result;
  }

  async recentTransactions(
    // filter: RecentTransactionsDto,
    param: GetParamsRequestDto,
  ) {
    const { page, limit } = param;
    const validatedPage = Math.max(page, 1);
    const validatedLimit = Math.max(limit, 1);
    const offSet = (validatedPage - 1) * validatedLimit;

    const {count,rows:transactions} = await this.trnxHistory.findAndCountAll({
        limit: validatedLimit,
        offset: offSet,
        order: [['created_at', 'DESC']],
        raw: true,
        nest:true
      });

    return { list: transactions, totalCount: count };
  }
  async totalReferralReferee(): Promise<Rewards> {
    const [totalReferral, totalReferee] = await Promise.all([
      this.rewardHisotry.count({
        where: {
          reward_settings_id: '1',
        },
      }),
      this.rewardHisotry.count({
        where: {
          reward_settings_id: '2',
        },
      }),
    ]);
    return {
      totalReferral:23, // totalReferral,
      totalReferee:21 // totalReferee,
    };
  }

  // async fetchLatestUserInfo(filters: GetNewlyAddedUserFilter) {
  //   const { filterUnique } = filters;
  //   const filterStartDate = this.getStartDateBasedOnActivity(filterUnique);

  //   const [
  //     newlyAddedUsersCount,
  //     totalUniqueDevicesCount,
  //     totalActiveUsersCount,
  //     totalUsersCount,
  //     totalUsersCount2,
  //     totalWalletsCount,
  //   ] = await Promise.all([
  //     this.usersRepository.count({
  //       distinct: true,
  //       where: {
  //         [Op.and]: [
  //           Sequelize.where(
  //             Sequelize.fn('DATE', Sequelize.col('created_at')),
  //             '=',
  //             Sequelize.fn('CURDATE'),
  //           ),
  //         ],
  //       },
  //     }),

  //     this.devicesRepository.count({
  //       distinct: true,
  //       col: 'device_token',
  //       where: {
  //         created_at: {
  //           [Op.gte]: filterStartDate,
  //         },
  //       },
  //     }),

  //     this.usersRepository.count({
  //       distinct: true,
  //       col: 'id',
  //       include: [
  //         {
  //           model: TrnxHistory,
  //           as: 'transactions',
  //           required: true,
  //           where: {
  //             created_at: {
  //               [Op.gte]: filterStartDate,
  //             },
  //           },
  //         },
  //       ],
  //     }),

  //     this.usersRepository.count({
  //       where: {
  //         created_at: {
  //           [Op.gte]: filterStartDate,
  //         },
  //       },
  //     }),

  //     this.usersRepository.count(),

  //     this.usersRepository.count({
  //       where: {
  //         created_at: {
  //           [Op.gte]: filterStartDate,
  //         },
  //       },
  //     }),
  //   ]);

  //   const totalInactiveUsersCount = totalUsersCount - totalActiveUsersCount;

  //   return {
  //     newlyAddedUsersCount,
  //     totalUniqueDevicesCount,
  //     totalActiveUsersCount,
  //     totalUsersCount,
  //     totalUsersCount2,
  //     totalWalletsCount,
  //     totalInactiveUsersCount,
  //   };
  // }

  async fetchLatestUserInfo(
    filters: GetNewlyAddedUserFilter
  ) {
    const { filterUnique, fromDate, toDate ,interval} = filters;

    const filterStartDate = this.getStartDateBasedOnActivity(filterUnique);
    const finalFromDate = fromDate || filterStartDate;
    const finalToDate = toDate || new Date(); // default to now if toDate not provided
    const getIntervalQuery = this.buildIntervalQuery(interval);
    const dateRange = {
      [Op.between]: [new Date(finalFromDate), new Date(finalToDate)],
    };


    const [
      newlyAddedUsersCount,
      totalUniqueDevicesCount,
      // totalUsersCount,
      // totalUsersCount2,
      totalWalletsCount,
      dailyActiveUsersCount,
      monthlyActiveUsersCount,
    ] = await Promise.all([
      this.usersRepository.count({
        distinct: true,
        where: {
          [Op.and]: [
            Sequelize.where(
              Sequelize.fn('DATE_FORMAT', Sequelize.col('created_at'), this.getDateFormatForInterval(interval)),
              '=',
              Sequelize.literal(getIntervalQuery),
            ),
          ],
        },
      }),

      this.usersRepository.count({
        distinct: true,
        col: 'device_id',
        where: {
          created_at: dateRange,
        },
      }),

      // this.usersRepository.count({
      //   where: {
      //     created_at: dateRange,
      //   },
      // }),

      // this.usersRepository.count(),

      this.walletRepository.count({
        where: {
          created_at: dateRange,
        },
      }),

      // daily active users count
      this.trnxHistory.count({
        distinct: true,
        col: 'user_id',
        where: {
          user_id: {
            [Op.ne]: 0
          },
          created_at:{ [Op.between]: [
            startOfDay(new Date()), // Start of today
            endOfDay(new Date())   // End of today
          ]},
        },
      }),
      // monthly active users count
      this.trnxHistory.count({
        distinct: true,
        col: 'user_id',
        where: {
          user_id: {
            [Op.ne]: 0
          },
          created_at:{
            [Op.between]:[startOfMonth(new Date()),endOfMonth(new Date())]
          },
        }
      })
    ]);

    const totalActiveUsersCountNew = await this.usersRepository.count({
      distinct: true,
      col: 'user_id',
      where: {
        created_at: dateRange,
      },
    });

    const totalActiveUsersCount = await this.usersRepository.count({
      distinct: true,
      col: 'user_id',
      include: [
        {
          model: Wallets,
          as: 'wallets',
          required: true,
          include: [
            {
              model: TrnxHistory,
              as: 'fromTransactions',
              required: false,
              // where: {
              //   created_at: dateRange,
              // },
            },
          ],
        },
      ],
      where: {
        created_at: dateRange,
        [Op.and]: Sequelize.literal(
          '`wallets->fromTransactions`.`id` IS NOT NULL',
        ),
      },
    });
    const totalInactiveUsersCount =
      totalActiveUsersCountNew - totalActiveUsersCount;

    return {
      newlyAddedUsersCount,
      totalUniqueDevicesCount,
      totalActiveUsersCount,
      // totalUsersCount,
      // totalUsersCount2,
      totalWalletsCount,
      totalInactiveUsersCount,
      dailyActiveUsersCount,
      monthlyActiveUsersCount,
    };
  }

  buildIntervalQuery(interval: string): string {
    switch (interval) {
      case 'Day':
        return 'CURDATE()';
      case 'Week':
        return 'DATE_FORMAT(CURDATE(), "%Y-%u")';
      case 'Month':
        return 'DATE_FORMAT(CURDATE(), "%Y-%m")';
      case 'Year':
        return 'DATE_FORMAT(CURDATE(), "%Y")';
      default:
        return 'DATE_FORMAT(CURDATE(), "%Y-%m")';
    }
  }

  getDateFormatForInterval(interval: string): string {
    switch (interval) {
      case 'Day':
        return '%Y-%m-%d';
      case 'Week':
        return '%Y-%u';
      case 'Month':
        return '%Y-%m';
      case 'Year':
        return '%Y';
      default:
        return '%Y-%m';
    }
  }

  getStartDateBasedOnActivity(filter: string): string {
    const startDate = new Date();

    switch (filter) {
      case 'today':
        startDate.setHours(0, 0, 0, 0);
        break;
      case 'yesterday':
        startDate.setDate(startDate.getDate() - 1);
        startDate.setHours(0, 0, 0, 0);
        break;
      case 'oneWeek':
        startDate.setDate(startDate.getDate() - 7);
        startDate.setHours(0, 0, 0, 0);
        break;
      case 'oneMonth':
        startDate.setMonth(startDate.getMonth() - 1);
        startDate.setHours(0, 0, 0, 0);
        break;
      case 'oneYear':
        startDate.setFullYear(startDate.getFullYear() - 1);
        startDate.setHours(0, 0, 0, 0);
        break;
      case 'all':
      default:
        return new Date(0).toISOString();
    }
    return startDate.toISOString().split('T')[0];
  }
}
