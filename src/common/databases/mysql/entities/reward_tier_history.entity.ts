import { Table, Column, Model, DataType } from 'sequelize-typescript';

@Table({
  tableName: 'reward_tier_history',
  timestamps: false,
})
export class RewardTierHistory extends Model<RewardTierHistory> {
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
    type: DataType.STRING,
    allowNull: false,
  })
  tx_type: string;

  @Column({
    type: DataType.INTEGER,
    allowNull: false,
  })
  tx_count: number;

  @Column({
    type: DataType.TINYINT,
    allowNull: false,
  })
  tier_1: number;

  @Column({
    type: DataType.TINYINT,
    allowNull: false,
  })
  tier_2: number;

  @Column({
    type: DataType.TINYINT,
    allowNull: false,
  })
  tier_3: number;

  @Column({
    type: DataType.TINYINT,
    allowNull: false,
  })
  tier_4: number;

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
}
export default RewardTierHistory;