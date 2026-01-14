import { Table, Column, Model, DataType } from 'sequelize-typescript';

@Table({
  tableName: 'invoices',
  timestamps: false,
})
export class Invoices extends Model<Invoices> {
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
  address: string;

  @Column({
    type: DataType.INTEGER,
    allowNull: false,
  })
  coin_id: number;

  @Column({
    type: DataType.STRING,
    allowNull: false,
  })
  coin_family: string;

  @Column({
    type: DataType.DOUBLE,
    allowNull: false,
  })
  amount: number;

  @Column({
    type: DataType.STRING,
    allowNull: false,
  })
  fiat_currency: string;

  @Column({
    type: DataType.DOUBLE,
    allowNull: false,
  })
  fiat_amount: number;

  @Column({
    type: DataType.STRING,
    allowNull: false,
  })
  created_for: string;

  @Column({
    type: DataType.STRING,
    allowNull: false,
  })
  note: string;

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
export default Invoices;