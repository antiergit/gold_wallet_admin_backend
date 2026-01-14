import {
  BelongsTo,
  Column,
  DataType,
  ForeignKey,
  HasOne,
  Model,
  Table,
} from 'sequelize-typescript';
import { Coins } from './coins.entity';
import { Wallets } from './wallets.entity';
import CoinsMarkets from './coins_markets.entity';
@Table({
  tableName: 'trnx_histories',
  timestamps: false,
  indexes: [
    {
      unique: false,
      fields: ['user_id'],
    },
    {
      unique: false,
      fields: ['type'],
    },
    {
      unique: false,
      fields: ['from_adrs'],
    },
    {
      unique: false,
      fields: ['to_adrs'],
    },
    {
      unique: false,
      fields: ['status'],
    },
    {
      unique: false,
      fields: ['blockchain_status'],
    },
    {
      unique: false,
      fields: ['coin_id'],
    },
    {
      unique: false,
      fields: ['coin_family'],
    },
  ],
})
export class TrnxHistory extends Model<TrnxHistory> {
  @Column({
    type: DataType.INTEGER,
    primaryKey: true,
    autoIncrement: true,
    allowNull: false,
  })
  id: number;

  @Column({
    type: DataType.INTEGER,
    allowNull: false,
  })
  user_id: number;

  @Column({
    type: DataType.ENUM(
      'none',
      'internal',
      'deposit',
      'withdraw',
      'smartcontractinteraction',
      'swap',
      'reward',
      'approve',
      'buy',
      'sell',
      'cross_chain',
    ),
    allowNull: true,
  })
  type: string;

  @Column({
    type: DataType.ENUM('APP','EXNG','MERCURYO','TRANSAK','ALCHEMY'),
    allowNull: true,
  })
  req_type: string;

  @Column({
    type: DataType.STRING,
    allowNull: true,
  })
  from_adrs: string;

  @Column({
    type: DataType.STRING,
    allowNull: true,
  })
  to_adrs: string;

  @Column({
    type: DataType.STRING,
    allowNull: true,
  })
  tx_id: string;

  @Column({
    type: DataType.TEXT,
    allowNull: true,
  })
  tx_raw: string;

  @Column({
    type: DataType.STRING,
    allowNull: true,
  })
  status: 'complete' | 'failed' | 'pending';

  @Column({
    type: DataType.ENUM('pending', 'failed', 'confirmed', 'revert'),
    allowNull: true,
  })
  blockchain_status: 'pending' | 'failed' | 'confirmed' | 'revert';

  @ForeignKey(() => Coins)
  @Column({
    type: DataType.INTEGER,
    allowNull: true,
  })
  coin_id: number;

  @Column({
    type: DataType.TINYINT,
    allowNull: true,
  })
  coin_family: number;

  @Column({
    type: DataType.DOUBLE,
    allowNull: true,
  })
  amount: number;

  @Column({
    type: DataType.INTEGER,
    allowNull: true,
  })
  block_id: number;

  @Column({
    type: DataType.DOUBLE,
    allowNull: true,
  })
  tx_fee: number;

  @Column({
    type: DataType.DOUBLE,
    allowNull: true,
  })
  swap_fee: number;

  @Column({
    type: DataType.DOUBLE,
    allowNull: true,
  })
  gas_limit: number;

  @Column({
    type: DataType.DOUBLE,
    allowNull: true,
  })
  gas_price: number;

  @Column({
    type: DataType.DOUBLE,
    allowNull: true,
  })
  gas_reverted: number;

  @Column({
    type: DataType.STRING,
    allowNull: true,
  })
  fiat_type: string;

  @Column({
    type: DataType.DOUBLE,
    allowNull: true,
  })
  fiat_price: number;

  @Column({
    type: DataType.INTEGER,
    allowNull: true,
  })
  nonce: number;

  @Column({
    type: DataType.INTEGER,
    allowNull: true,
  })
  to_user_id: number;


  @Column({
    type: DataType.STRING,
    allowNull: true,
  })
  merchant_id: string;

  @Column({
    type: DataType.STRING,
    allowNull: true,
  })
  order_id: string;

  @Column({
    type: DataType.ENUM('pending', 'completed', 'processing'),
    allowNull: true,
  })
  order_status: 'pending' | 'completed' | 'processing';


  @Column({
    type: DataType.DATE,
    allowNull: true,
    validate: {},
    field: 'created_at',
  })
  created_at: Date;

  @Column({
    type: DataType.DATE,
    allowNull: true,
    validate: {},
    field: 'updated_at',
  })
  updated_at: Date;

  @BelongsTo(() => Coins, {
    foreignKey: 'coin_id',
    targetKey: 'coin_id',
    as: 'coin',
  })
  coin: Coins;

  @BelongsTo(() => Wallets, {
    foreignKey: 'from_adrs',
    targetKey: 'wallet_address',
    as: 'fromWallet',
  })
  fromWallet: Wallets;

  @BelongsTo(() => Wallets, {
    foreignKey: 'to_adrs',
    targetKey: 'wallet_address',
    as: 'toWallet',
  })
  toWallet: Wallets;

  @HasOne(() => CoinsMarkets, {
    foreignKey: 'coin_id',
    sourceKey: 'coin_id',
    as: 'coinMarket',
  })
  coinMarket: CoinsMarkets;
}
export default TrnxHistory;
