import { Column, DataType, Model, Table } from 'sequelize-typescript';

@Table({
  tableName: 'coins_performance',
  timestamps: false,
})
export class CoinPerformance extends Model<CoinPerformance> {
  @Column({
    type: DataType.INTEGER,
    primaryKey: true,
    allowNull: false,
    autoIncrement: true,
  })
  id: number;

  @Column({
    type: DataType.STRING,
    allowNull: false,
  })
  cmd_id: string;

  @Column({
    type: DataType.INTEGER,
    allowNull: false,
  })
  cmc_slug: number;

  @Column({
    type: DataType.STRING,
    allowNull: false,
  })
  fiat_currency: string;

  @Column({
    type: DataType.JSON,
    allowNull: false,
  })
  price_change_in_yesterday: string;

  @Column({
    type: DataType.JSON,
    allowNull: true,
  })
  price_change_in_24h: string;

  @Column({
    type: DataType.JSON,
    allowNull: true,
  })
  price_change_in_7d: string;

  @Column({
    type: DataType.JSON,
    allowNull: true,
  })
  price_change_in_30d: string;

  @Column({
    type: DataType.JSON,
    allowNull: true,
  })
  price_change_in_365d: string;

  @Column({
    type: DataType.JSON,
    allowNull: true,
  })
  price_change_in_all_time: string;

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
}
export default CoinPerformance;