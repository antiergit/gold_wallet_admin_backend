import { Column, DataType, Model, Table } from 'sequelize-typescript';

@Table({
  tableName: 'tron_bandwidths',
  timestamps: false,
})
export class TronBandWidth extends Model<TronBandWidth> {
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
  tron_trc10_bandwidth: number;

  @Column({
    type: DataType.INTEGER,
    allowNull: false,
  })
  tron_trc20_bandwidth: number;

  @Column({
    type: DataType.INTEGER,
    allowNull: false,
  })
  tron_bandwidth: number;

  @Column({
    type: DataType.DATE,
    allowNull: false,
  })
  created_at: Date;

  @Column({
    type: DataType.DATE,
    allowNull: false,
  })
  updated_at: Date;
}
export default TronBandWidth;