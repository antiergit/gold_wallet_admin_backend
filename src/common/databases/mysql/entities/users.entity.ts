import {
  Column,
  DataType,
  Model,
  Table,
  HasOne,
  HasMany,
  PrimaryKey,
  AutoIncrement,
} from 'sequelize-typescript';
import { FiatCurrency } from './fiat_currency.entity';
import { Wallets } from './wallets.entity';
import { TrnxHistory } from './trnx_history.entity';

import { RewardHistory } from './reward_history.entity';
import DeviceTokens from './device_tokens.entity';

@Table({
  tableName: 'users',
  timestamps: false,
})
export class Users extends Model<Users> {
  @PrimaryKey
  @AutoIncrement
  @Column({
    type: DataType.INTEGER,
    primaryKey: true,
    autoIncrement: true,
    allowNull: false
  })
  user_id: number;


  @Column({
    type: DataType.STRING,
    allowNull: true,
  })
  user_name: string;

  @Column({
    type: DataType.INTEGER,
    allowNull: false,
  })
  referral_type_id: number;

  @Column({
    type: DataType.STRING,
    allowNull: false,
  })
  referral_code: string;

  @Column({
    type: DataType.STRING,
    allowNull: true,
  })
  device_id: string;

  @Column({
    type: DataType.INTEGER,
    allowNull: false,
    defaultValue: 0,
  })
  referral_count: number;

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

  @Column({
    type: DataType.TEXT,
    allowNull: true,
  })
  m_pin: string;

  @Column({
    type: DataType.JSON,
    allowNull: true,
  })
  pin_history: any;

  // Associations
  // @HasOne(() => FiatCurrency, {
  //   foreignKey: 'id',
  //   //  sourceKey: 'currency_fiat_id',
  //   as: 'fiat_currency',
  // })
  // fiat_currency: FiatCurrency;

  // @HasMany(() => RewardHistory, {
  //   foreignKey: 'user_id',
  //   sourceKey: 'user_id',
  //   as: 'reward_history',
  // })
  // reward_history: RewardHistory[];

  // @HasMany(() => RewardHistory, {
  //   foreignKey: 'completed_by_user_id',
  //   sourceKey: 'user_id',
  //   as: 'user_two_reward_history',
  // })
  // user_two_reward: RewardHistory[];

  @HasMany(() => Wallets, {
    foreignKey: 'user_id',
    sourceKey: 'user_id',
    as: 'wallets',
  })
  wallets: Wallets[];

  @HasMany(() => TrnxHistory, {
    foreignKey: 'user_id',
    sourceKey: 'user_id',
    as: 'transactions',
  })
  transactions: TrnxHistory[];

  @HasMany(() => DeviceTokens, {
    foreignKey: 'user_id',
    sourceKey: 'user_id',
  })
  device_tokens: DeviceTokens[];

    // @HasMany(() => UserWalletList, {
    //   foreignKey: 'user_id',
    //   sourceKey: 'id',
    //   as: 'user_wallets',
    // })
    // user_wallets: UserWalletList[];

  //   @HasMany(() => UserWalletBalanceSum, {
  //     foreignKey: 'user_id',
  //     sourceKey: 'wallet_id',
  //     as: 'total_balance',
  //   })
  //   total_balance: UserWalletBalanceSum[];
}
export default Users;
