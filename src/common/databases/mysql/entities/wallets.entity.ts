import {
  Column,
  DataType,
  ForeignKey,
  Model,
  Table,
  BelongsTo,
  HasMany,
} from 'sequelize-typescript';
import { Coins } from './coins.entity';
import Users from './users.entity';
import TrnxHistory from './trnx_history.entity';

@Table({
  tableName: 'wallets',
  timestamps: false,
})
export class Wallets extends Model<Wallets> {
  @Column({
    type: DataType.INTEGER,
    primaryKey: true,
    autoIncrement: true,
    allowNull: false,
  })
  wallet_id: number;

  @Column({
    type: DataType.INTEGER,
    allowNull: true,
  })
  user_id: number;


  @Column({
    type: DataType.STRING,
    allowNull: true,
  })
  wallet_name: string;

  @Column({
    type: DataType.STRING,
    allowNull: true,
  })
  wallet_address: string;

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
  balance: number;

  @Column({
    type: DataType.TINYINT,
    allowNull: false,
  })
  status: 0 | 1

  @Column({
    type: DataType.TINYINT,
    allowNull: false,
  })
  is_deleted: number;

  @Column({
    type: DataType.TINYINT,
    allowNull: false,
    defaultValue: 0,
  })
  default_wallet: number;

  
  @Column({
    type: DataType.INTEGER,
    allowNull: true,
  })
  sort_order: number;

  @Column({
    type: DataType.DATE,
    allowNull: true,
  })
  created_at: Date;

  @Column({
    type: DataType.DATE,
    allowNull: true,
  })
  updated_at: Date;

  @BelongsTo(() => Coins, {
    foreignKey: 'coin_id',
    targetKey: 'coin_id',
    as: 'coins',
  })
  coin: Coins;

  @BelongsTo(() => Users, {
    foreignKey: 'user_id',
    targetKey: 'user_id',
    as: 'users',
  })
  users: Users;

  @HasMany(() => TrnxHistory, {
    foreignKey: 'from_adrs',
    sourceKey: 'wallet_address',
    as: 'fromTransactions',
  })
  fromTransactions: TrnxHistory[];

  @HasMany(() => TrnxHistory, {
    foreignKey: 'to_adrs',
    sourceKey: 'wallet_address',
    as: 'toTransactions',
  })
  toTransactions: TrnxHistory[];
}
export default Wallets;
