import { Inject, Logger } from '@nestjs/common';
import * as CM from 'src/constants';
import BlockchainNetworks from 'src/common/databases/mysql/entities/blockchain_networks.entity';
import Wallets from 'src/common/databases/mysql/entities/wallets.entity';
import TrnxHistory from 'src/common/databases/mysql/entities/trnx_history.entity';
import { GetParamsRequestDto, GetBlockchainDto } from './blockchain-status.dto';
import { Op } from 'sequelize';
import CoinsMarkets from 'src/common/databases/mysql/entities/coins_markets.entity';

export class BlockchainStatusService {
  constructor(
    @Inject(CM.BLOCKCHAIN_STATUS)
    private readonly blockchainNetworks: typeof BlockchainNetworks,
    @Inject(CM.WALLETS_REPOSITORY)
    private readonly walletsRepository: typeof Wallets,
    @Inject(CM.TRANSACTION_REPOSITORY)
    private readonly transactionRepository: typeof TrnxHistory,
    @Inject(CM.COIN_MARKETS_REPOSITORY)
    private readonly coinMarketRepository: typeof CoinsMarkets,
  ) {}

  async updateBlockchainStatus(chain: string, status: string) {
    const [coin, created] = await this.blockchainNetworks.findOrCreate({
      where: { coin_family: chain, server: 'mainnet' },
      defaults: {
        name: chain,
        coin_family: chain,
        health_status: status,
        balance: 0,
        swaps: 0,
        transaction_volume: '0',
        server: 'mainnet',
        created_at: new Date(),
        updated_at: new Date(),
      },
    });

    if (created) {
      Logger.log(`Created chain: ${chain} having the coin${coin}`);
    }

    const [trxResult, balanceResult] = await Promise.all([
      this.transactionRepository.findOne({
        attributes: [
          'coin_family',
          [
            this.transactionRepository.sequelize.fn(
              'COUNT',
              this.transactionRepository.sequelize.col('*'),
            ),
            'total_swaps',
          ],
          [
            this.transactionRepository.sequelize.fn(
              'SUM',
              this.transactionRepository.sequelize.col('amount'),
            ),
            'amount',
          ],
        ],
        where: { coin_family: chain, type: 'swap' },
        group: ['coin_family'],
        order: [
          [this.transactionRepository.sequelize.literal('amount'), 'DESC'],
        ],
        raw: true,
      }),
      this.walletsRepository.findOne({
        attributes: [
          'coin_family',
          [
            this.walletsRepository.sequelize.fn(
              'SUM',
              this.walletsRepository.sequelize.col('balance'),
            ),
            'balance',
          ],
        ],
        where: { coin_family: chain },
        group: ['coin_family'],
        raw: true,
      }),
    ]);

    const totalBalance = balanceResult?.balance
      ? Number(balanceResult.balance)
      : 0;
    const totalAmount = trxResult?.amount ? Number(trxResult.amount) : 0;

    await this.blockchainNetworks.update(
      {
        health_status: status,
        balance: totalBalance,
        swaps: totalAmount,
        updated_at: new Date(),
      },
      { where: { coin_family: chain, server: 'mainnet' } },
    );
  }

  async fetchBlockchainList(
    param: GetParamsRequestDto,
    payload?: GetBlockchainDto,
  ): Promise<{ list: any[]; totalCount: number }> {
    const pagination = this.getPagination(param);
    const whereCondition = this.buildWhereCondition(payload);

    const { rows, count } = await this.fetchBlockchainRows(
      pagination,
      whereCondition,
    );

    const priceMap = await this.getPriceMap(rows);

    const updatedRows = this.attachFiatBalances(rows, priceMap);

    return { list: updatedRows, totalCount: count };
  }

  private getPagination(param: GetParamsRequestDto) {
    const validatedPage = Math.max(param.page, 1);
    const validatedLimit = Math.max(param.limit, 1);
    return {
      limit: validatedLimit,
      offset: (validatedPage - 1) * validatedLimit,
    };
  }

  private buildWhereCondition(payload?: GetBlockchainDto) {
    const where: any = { server: CM.EM.NODE_ENV === CM.DEVELOPMENT ? 'testnet' : 'mainnet' };

    if (payload?.healthStatus?.length) {
      where.health_status = { [Op.in]: payload.healthStatus };
    }

    return where;
  }

  private async fetchBlockchainRows(
    pagination: { limit: number; offset: number },
    where: any,
  ) {
    return await this.blockchainNetworks.findAndCountAll({
      attributes: [
        'id',
        'coin_family',
        'symbol',
        'health_status',
        'balance',
        'swaps',
        'server',
        'transaction_volume',
        // 'on_off_ramp',
        'created_at',
      ],
      where,
      limit: pagination.limit,
      offset: pagination.offset,
      order: [['created_at', 'DESC']],
    });
  }

  private async getPriceMap(rows: any[]) {
    const coinSymbols = rows.map((row) => row.symbol);

    const currentPrices = await this.coinMarketRepository.findAll({
      where: {
        coin_symbol: { [Op.in]: coinSymbols },
        fiat_type: 'usd',
      },
      attributes: ['value', 'coin_symbol'],
    });

    return currentPrices.reduce(
      (map, price) => {
        map[price.coin_symbol] = price.value;
        return map;
      },
      {} as Record<string, number>,
    );
  }

  private attachFiatBalances(rows: any[], priceMap: Record<string, number>) {
    return rows.map((row) => {
      const currentPrice = priceMap[row.symbol] ?? 0;
      const fiatBalance = (row.balance ?? 0) * currentPrice;

      return {
        ...row.dataValues,
        fiat_balance: fiatBalance.toFixed(2),
      };
    });
  }
}
