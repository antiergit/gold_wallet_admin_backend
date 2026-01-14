import { Table, Column, Model, DataType, BelongsTo } from 'sequelize-typescript';
import Coins from './coins.entity';

@Table({
  tableName: 'reward_settings',
  timestamps: false,
})
export class RewardSettings extends Model {
  @Column({
    type: DataType.INTEGER,
    allowNull: false,
    primaryKey: true,
    autoIncrement: true,
  })
  id: number;

  @Column({
    type: DataType.ENUM('self_swap', 'referral_swap'),
    allowNull: false,
  })
  criteria: 'self_swap' | 'referral_swap';

  @Column({
    type: DataType.STRING(100),
    allowNull: true,
    defaultValue: null,
  })
  title: string | null;

  @Column({
    type: DataType.STRING(255),
    allowNull: true,
    defaultValue: null,
  })
  admin_percentage: string | null;

  @Column({
    type: DataType.STRING(20),
    allowNull: false,
  })
  referral_percentage: string;

  @Column({
    type: DataType.STRING(255),
    allowNull: true,
    defaultValue: null,
  })
  referee_percentage: string | null;

  @Column({
    type: DataType.INTEGER,
    allowNull: false,
  })
  reward_coin_id: number;

  @Column({
    type: DataType.INTEGER,
    allowNull: false,
  })
  cmc_id: number;

  @Column({
    type: DataType.INTEGER,
    allowNull: false,
  })
  status: number;

  @Column({
    type: DataType.DATE,
    defaultValue: DataType.NOW,
  })
  created_at: Date;

  @Column({
    type: DataType.DATE,
    defaultValue: DataType.NOW,
  })
  updated_at: Date;

  @BelongsTo(() => Coins, {
    foreignKey: 'reward_coin_id',
    targetKey: 'coin_id',
    as: 'coins',
  })
  coin: Coins;

}
export default RewardSettings;