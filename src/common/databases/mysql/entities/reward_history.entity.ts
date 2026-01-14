import { Table, Column, Model, DataType, BelongsTo, HasMany } from 'sequelize-typescript';
import Users from './users.entity';
import RewardEarningsHistory from './reward_earnings_history.entity';

@Table({
  tableName: 'reward_history',
  timestamps: false,
})
export class RewardHistory extends Model<RewardHistory> {
  @Column({
    type: DataType.INTEGER,
    allowNull: false,
    primaryKey: true,
    autoIncrement: true,
  })
  id: number;

  @Column({
    type: DataType.INTEGER,
    allowNull: false,
  })
  reward_settings_id: number;

  @Column({
    type: DataType.INTEGER,
    allowNull: false,
  })
  user_id: number;

  @Column({
    type: DataType.INTEGER,
    allowNull: false,
  })
  completed_by_user_id: number;

  @Column({
    type: DataType.INTEGER,
    allowNull: false,
  })
  coin_id: number;

  @Column({
    type: DataType.INTEGER,
    allowNull: false,
  })
  amount: number;

  @Column({
    type: DataType.ENUM('referral', 'self'),
    allowNull: false,
  })
  reward_for: 'referral' | 'self';

  @Column({
    type: DataType.TINYINT,
    allowNull: false,
    defaultValue: 0,
  })
  status: number;

  @Column({
    type: DataType.DATE,
    allowNull: false,
    defaultValue: DataType.NOW,
  })
  credited_at: Date;

  @Column({
    type: DataType.STRING,
    allowNull: true,
    defaultValue: null,
  })
  reward_distribution_hash: string;

  @Column({
    type: DataType.INTEGER,
    allowNull: true,
    defaultValue: null,
  })
  tx_id: number;

  @Column({
    type: DataType.DATE,
    allowNull: false,
    defaultValue: DataType.NOW,
  })
  created_at: Date;

  @Column({
    type: DataType.DATE,
    allowNull: false,
    defaultValue: DataType.NOW,
  })
  updated_at: Date;

  @BelongsTo(() => Users, {
    foreignKey: 'user_id',
    targetKey: 'user_id',
    as: 'users',
  })
  users: Users;

  @BelongsTo(() => Users, {
    foreignKey: 'completed_by_user_id',
    targetKey: 'user_id',
    as: 'user_two_reward',
  })
  userTwoReward: Users;

  @HasMany(() => RewardEarningsHistory, {
    foreignKey: 'user_id',
    sourceKey: 'user_id',
    as: 'rewardEarnings',
  })
  rewardEarnings: RewardEarningsHistory[];

}
export default RewardHistory;
