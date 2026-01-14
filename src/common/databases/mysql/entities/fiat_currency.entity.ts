import { Column, DataType, Model, Table } from 'sequelize-typescript';

@Table({
  tableName: 'currency_fiats',
  timestamps: false,
})
export class FiatCurrency extends Model<FiatCurrency> {
  @Column({
    type: DataType.INTEGER,
    primaryKey: true,
    allowNull: false,
    autoIncrement: true,
  })
  currency_id: number;

  @Column({
    type: DataType.STRING,
    allowNull: false,
  })
  currency_name: string;

  @Column({
    type: DataType.STRING,
    allowNull: true,
  })
  currency_code: string;

  @Column({
    type: DataType.STRING,
    allowNull: true,
  })
  currency_symbol: string;

  @Column({
    type: DataType.DECIMAL(10, 2),
    allowNull: false
  })
  price_in_usd: number;

  @Column({
    type: DataType.INTEGER,
    allowNull: false,
  })
  uuid: number;

  @Column({
    type: DataType.STRING,
    allowNull: true,
  })
  image: string;

  @Column({
    type: DataType.TINYINT,
    allowNull: true,
  })
  status: number;

  @Column({
    type: DataType.DATE,
    allowNull: true,
    validate: {},
    field: 'created_at',
  })
  created_at: Date;

  @Column({
    type: DataType.DATE,
    allowNull: true,
    validate: {},
    field: 'updated_at',
  })
  updated_at: Date;
}
export default FiatCurrency;
