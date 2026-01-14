import {
  Table,
  Column,
  Model,
  DataType,
  PrimaryKey,
  AutoIncrement,
  CreatedAt,
  UpdatedAt,
  BelongsTo
} from 'sequelize-typescript';
import Wallets from './wallets.entity';
import * as CM from 'src/constants';

@Table({
  tableName: 'stakes',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at',
})
export class Stake extends Model<Stake> {
  @PrimaryKey
  @AutoIncrement
  @Column({
    type: DataType.INTEGER,
    allowNull: false,
  })
  id: number;

  @Column({
    type: DataType.INTEGER,
    allowNull: false,
  })
  user_id: number;

  @Column({
    type: DataType.INTEGER,
    allowNull: false,
  })
  wallet_id: string;

  @Column({
    type: DataType.STRING(16),
    allowNull: false,
  })
  asset_symbol: string;

  @Column({
    type: DataType.DECIMAL(32, 8),
    allowNull: false,
  })
  staked_amount: number;

  @Column({
    type: DataType.DECIMAL(5, 2),
    allowNull: false,
  })
  yield_rate: number;

  @Column({
    type: DataType.DECIMAL(32, 8),
    allowNull: false,
    defaultValue: 0,
  })
  earnings: number;

  @Column({
    type: DataType.DECIMAL(32, 8),
    allowNull: true,
    defaultValue: 0,
  })
  rewards: number;

  @Column({
    type: DataType.INTEGER,
    allowNull: false,
  })
  duration_months: number;

  @Column({
    type: DataType.DATE,
    allowNull: false,
  })
  start_date: Date;

  @Column({
    type: DataType.DATE,
    allowNull: false,
  })
  unlock_date: Date;

  @Column({
    type: DataType.ENUM(...Object.values(CM.STATUS.STAKE_STATUS)),
    allowNull: false,
    defaultValue: CM.STATUS.STAKE_STATUS.ACTIVE,
  })
  status: string;

  @CreatedAt
  @Column({
    type: DataType.DATE,
    allowNull: false,
  })
  created_at: Date;

  @UpdatedAt
  @Column({
    type: DataType.DATE,
    allowNull: false,
  })
  updated_at: Date;

  @BelongsTo(() => Wallets, {
    foreignKey: 'wallet_id',
    targetKey: 'wallet_id',
    as: 'walletDetail',
  })
  walletDetail: Wallets;
}

export default Stake; 