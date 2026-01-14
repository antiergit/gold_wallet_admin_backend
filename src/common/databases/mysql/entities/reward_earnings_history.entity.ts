import {
  Table,
  Column,
  Model,
  DataType,
  BelongsTo,
} from 'sequelize-typescript';
import RewardHistory from './reward_history.entity';
import Users from './users.entity';

@Table({
  tableName: 'reward_total_earnings_history',
  timestamps: false,
})
export class RewardEarningsHistory extends Model<RewardEarningsHistory> {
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
  user_id: number;

  @Column({
    type: DataType.INTEGER,
    allowNull: false,
  })
  from_user_id: number;

  @Column({
    type: DataType.STRING,
    allowNull: false,
    defaultValue: '0',
  })
  total_amount: string;

  @Column({
    type: DataType.STRING,
    allowNull: false,
    defaultValue: '0',
  })
  total_pending_amount: string;

  @Column({
    type: DataType.STRING,
    allowNull: false,
    defaultValue: '0',
  })
  total_claimed_amount: string;

  @Column({
    type: DataType.STRING,
    allowNull: false,
    defaultValue: '0',
  })
  total_unclaimed_amount: string;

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

  @BelongsTo(() => RewardHistory, {
    foreignKey: 'user_id',
    targetKey: 'user_id',
    as: 'rewardEarnings',
  })
  rewardHistory: RewardHistory;

  @BelongsTo(() => Users, {
    foreignKey: 'from_user_id',
    targetKey: 'user_id',
    as: 'completedByUsers',
  })
  completedByUsers: Users;

  @BelongsTo(() => Users, {
    foreignKey: 'user_id',
    targetKey: 'user_id',
    as: 'referralUsers',
  })
  referralUsers: Users;
}
export default RewardEarningsHistory;
