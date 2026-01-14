import { Column, DataType, Model, Table } from 'sequelize-typescript';

@Table({
  tableName: 'coin_price_in_fiat_graphs',
  timestamps: false,
})
export class CoinGraph extends Model<CoinGraph> {
  @Column({
    type: DataType.INTEGER,
    allowNull: false,
    autoIncrement: true,
    primaryKey: true,
  })
  id: number;

  @Column({
    type: DataType.INTEGER,
    allowNull: false,
  })
  cmc_id: number;

  @Column({
    type: DataType.STRING,
    allowNull: true,
  })
  fiat_type: string;

  @Column({
    type: DataType.STRING,
    allowNull: true,
  })
  type: string;

  @Column({
    type: DataType.JSON,
    allowNull: true,
  })
  sparkline: JSON;

  @Column({
    type: DataType.STRING,
    allowNull: true,
  })
  latest_price_source: string;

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
export default CoinGraph;