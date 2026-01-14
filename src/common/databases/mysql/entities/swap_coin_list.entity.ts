import { Column, DataType, Model, Table } from 'sequelize-typescript';

@Table({
  tableName: 'swap_coin_list',
  timestamps: false,
})
export class SwapCoinList extends Model<SwapCoinList> {
  @Column({
    type: DataType.INTEGER,
    allowNull: false,
    primaryKey: true,
    autoIncrement: true,
  })
  id: number;

  @Column({
    type: DataType.INTEGER,
    allowNull: true,
  })
  chain_id: number;

  @Column({
    type: DataType.INTEGER,
    allowNull: true,
  })
  coin_id: number;

  @Column({
    type: DataType.STRING,
    allowNull: true,
  })
  coin_name: string;

  @Column({
    type: DataType.STRING,
    allowNull: true,
  })
  coin_symbol: string;

  @Column({
    type: DataType.TEXT,
    allowNull: true,
  })
  coin_image: string;

  @Column({
    type: DataType.INTEGER,
    allowNull: true,
  })
  decimals: number;

  @Column({
    type: DataType.STRING,
    allowNull: true,
  })
  token_address: string;

  @Column({
    type: DataType.INTEGER,
    allowNull: true,
  })
  is_token: number;

  @Column({
    type: DataType.ENUM('0', '1'),
    allowNull: true,
  })
  is_active: '0' | '1';

  @Column({
    type: DataType.STRING,
    allowNull: true,
  })
  coin_family: string;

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
export default SwapCoinList;