import { Column, DataType, Model, Table } from 'sequelize-typescript';

@Table({
  tableName: 'gas_prices',
  timestamps: false,
})
export class GasFees extends Model<GasFees> {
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
  coin_family: string;

  @Column({
    type: DataType.DOUBLE,
    allowNull: true,
  })
  safe_gas_price: number;

  @Column({
    type: DataType.DOUBLE,
    allowNull: true,
  })
  propose_gas_price: number;

  @Column({
    type: DataType.DOUBLE,
    allowNull: true,
  })
  fast_gas_price: number;

  // @Column({
  //   type: DataType.DOUBLE,
  //   allowNull: true,
  // })
  // suggest_base_fee: number;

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
export default GasFees;
