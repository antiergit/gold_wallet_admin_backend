import {
  Table,
  Column,
  Model,
  PrimaryKey,
  AutoIncrement,
  DataType,
  ForeignKey,
  BelongsTo,
  HasOne,
  HasMany,
} from 'sequelize-typescript';
import { CoinsMarkets } from './coins_markets.entity';
import { CoinPerformance } from './coin_performance.entity';
import { CustomToken } from './custom_token.entity';
import { Wallets } from './wallets.entity';
import { TrnxHistory } from './trnx_history.entity';
import { CoinGraph } from './coin_graph.entity';
import { RewardHistory } from './reward_history.entity';

@Table({
  tableName: 'coins',
  timestamps: false,
  underscored: true, // Ensures column names use snake_case
})
export class Coins extends Model<Coins> {
  @PrimaryKey
  @AutoIncrement
  @Column({
    type: DataType.INTEGER,
    allowNull: false,
  })
  coin_id: number;

  // @Column({
  //   type: DataType.STRING,
  //   allowNull: true,
  // })
  // price_source_slug: string;

  @Column({
    type: DataType.STRING,
    allowNull: true,
  })
  coin_symbol: string;

  // @HasOne(() => CoinsMarkets, {
  //   foreignKey: 'price_source_slug',
  //   sourceKey: 'price_source_slug',
  // })
  // fiat_price_data: CoinsMarkets;

  // @HasOne(() => CoinPerformance, {
  //   foreignKey: 'cmc_id',
  //   sourceKey: 'price_source_slug',
  // })
  // coin_performance: CoinPerformance;

  // @HasOne(() => CustomToken, { foreignKey: 'coin_id', sourceKey: 'coin_id' })
  // customToken: CustomToken;

  @HasOne(() => Wallets, { foreignKey: 'coin_id', sourceKey: 'coin_id' })
  wallet_data: Wallets;

  @HasMany(() => Wallets, { foreignKey: 'coin_id', sourceKey: 'coin_id' })
  native_wallet_data: Wallets[];

  @HasMany(() => TrnxHistory, { foreignKey: 'coin_id', sourceKey: 'coin_id' })
  coin_transation_data: TrnxHistory[];

  @HasOne(() => CoinGraph, { foreignKey: 'coin', sourceKey: 'coin_symbol' })
  fiat_price_graph_data: CoinGraph;

  @HasMany(() => RewardHistory, { foreignKey: 'rewardCoin', sourceKey: 'coin_id' })
  rewardCoin: RewardHistory[];
}

export default Coins;
