import { Table, Column, Model, DataType, BelongsTo, HasOne } from 'sequelize-typescript';
import Coins from './coins.entity';

@Table({
  tableName: 'coin_price_in_fiats',
  timestamps: false
})
export class CoinsMarkets extends Model<CoinsMarkets> {
  @Column({
    type: DataType.INTEGER,
    allowNull: false,
    primaryKey: true,
    autoIncrement: true,
  })
  id: number;

  @Column({
    type: DataType.INTEGER,
    allowNull: true,
  })
  coin_id: number;

  @Column({
    type: DataType.STRING,
    allowNull: true,
  })
  coin_symbol: string;

  @Column({
    type: DataType.STRING,
    allowNull: true,
  })
  coin_name: string;

  @Column({
    type: DataType.INTEGER,
    allowNull: true,
  })
  coin_family: number;

  @Column({
    type: DataType.INTEGER,
    allowNull: true,
  })
  cmc_id: number;

  @Column({
    type: DataType.STRING,
    allowNull: true,
  })
  price_source_slug: string;

  @Column({
    type: DataType.STRING,
    allowNull: true,
  })
  fiat_type: string;

  @Column({
    type: DataType.DOUBLE,
    allowNull: true,
  })
  value: number;

  @Column({
    type: DataType.DOUBLE,
    allowNull: true,
  })
  market_cap: number;

  @Column({
    type: DataType.DOUBLE,
    allowNull: true,
  })
  rank: number;

  @Column({
    type: DataType.DOUBLE,
    allowNull: true,
  })
  volume_24h: number;

  @Column({
    type: DataType.DOUBLE,
    allowNull: true,
  })
  roi: number;

  @Column({
    type: DataType.DOUBLE,
    allowNull: true,
  })
  open: number;

  @Column({
    type: DataType.DOUBLE,
    allowNull: true,
  })
  high: number;

  @Column({
    type: DataType.DOUBLE,
    allowNull: true,
  })
  average: number;

  @Column({
    type: DataType.DOUBLE,
    allowNull: true,
  })
  close: number;

  @Column({
    type: DataType.DOUBLE,
    allowNull: true,
  })
  low: number;

  @Column({
    type: DataType.DOUBLE,
    allowNull: true,
  })
  low_24h: number;

  @Column({
    type: DataType.DOUBLE,
    allowNull: true,
  })
  price_change_24h: number;

  @Column({
    type: DataType.DOUBLE,
    allowNull: true,
  })
  price_change_percentage_24h: number;

  @Column({
    type: DataType.DOUBLE,
    allowNull: true,
  })
  change_price: number;

  @Column({
    type: DataType.STRING,
    allowNull: true,
  })
  token_address: string;

  @Column({
    type: DataType.DOUBLE,
    allowNull: true,
  })
  circulating: number;

  @Column({
    type: DataType.DOUBLE,
    allowNull: true,
  })
  total_supply: number;

  @Column({
    type: DataType.DOUBLE,
    allowNull: true,
  })
  max_supply: number;

  @Column({
    type: DataType.JSON,
    allowNull: true,
  })
  latest_price: any;

  @Column({
    type: DataType.DATE,
    allowNull: true,
    field: 'created_at',
  })
  created_at: Date;

  @Column({
    type: DataType.DATE,
    allowNull: true,
    field: 'updated_at',
  })
  updated_at: Date;

  
  @BelongsTo(() => Coins, {
    foreignKey: 'coin_id',
    targetKey: 'coin_id',
    as: 'coins',
  })
  coins: Coins;

}
export default CoinsMarkets;