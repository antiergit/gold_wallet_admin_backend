import { Table, Column, Model, DataType } from 'sequelize-typescript';

@Table({
  tableName: 'price_alerts',
  timestamps: false,
})
export class PriceAlert extends Model<PriceAlert> {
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
    allowNull: true,
  })
  coin_id: number;

  @Column({
    type: DataType.STRING,
    allowNull: true,
  })
  wallet_address: string;

  @Column({
    type: DataType.DOUBLE,
    allowNull: true,
  })
  price: number;

  @Column({
    type: DataType.DOUBLE,
    allowNull: true,
  })
  percentage: number;

  @Column({
    type: DataType.STRING,
    allowNull: true,
  })
  fiat_type: string;

  @Column({
    type: DataType.DOUBLE,
    allowNull: true,
  })
  price_in_usd_per_unit: number;

  @Column({
    type: DataType.STRING,
    allowNull: true,
  })
  type: string;

  @Column({
    type: DataType.STRING,
    allowNull: true,
    defaultValue: 'pending',
  })
  status: string;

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
export default PriceAlert;