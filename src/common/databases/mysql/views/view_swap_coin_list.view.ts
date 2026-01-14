import { Column, DataType, Model, Table } from 'sequelize-typescript';

@Table({
  tableName: 'view_swap_coin_list', // Replace with your actual table name
  timestamps: false, // Adjust if your table uses timestamps
})
export class SwapCoinList extends Model {
  @Column({ type: DataType.INTEGER, allowNull: true })
  swap_id: number;

  @Column({ type: DataType.INTEGER, allowNull: true })
  wallet_id: number;

  @Column({ type: DataType.INTEGER, allowNull: true })
  coin_id: number;

  @Column({ type: DataType.INTEGER, allowNull: true })
  chain_id: number;

  @Column({ type: DataType.STRING, allowNull: true })
  coin_name: string;

  @Column({ type: DataType.STRING, allowNull: true })
  coin_symbol: string;

  @Column({ type: DataType.STRING, allowNull: true })
  coin_image: string;

  @Column({ type: DataType.STRING, allowNull: true })
  is_token: string;

  @Column({ type: DataType.STRING, allowNull: true })
  token_address: string;

  @Column({ type: DataType.STRING, allowNull: true })
  decimals: string;

  @Column({
    type: DataType.TINYINT,
    allowNull: true,
  })
  coin_status: 0 | 1;

  @Column({
    type: DataType.ENUM('0', '1'),
    allowNull: true,
  })
  pancake_swap: '0' | '1';

  @Column({ type: DataType.INTEGER, allowNull: true })
  wallet_user_id: number;

  @Column({
    type: DataType.ENUM('0', '1'),
    allowNull: true,
  })
  coin_exists: '0' | '1';

  @Column({ type: DataType.BOOLEAN, allowNull: true })
  wallet_exists: boolean;

  @Column({ type: DataType.DOUBLE, allowNull: true })
  wallet_balance: number;

  @Column({ type: DataType.INTEGER, allowNull: true })
  fiat_id: number;

  @Column({ type: DataType.STRING, allowNull: true })
  fiat_full_name: string;

  @Column({ type: DataType.STRING, allowNull: true })
  fiat_symbol: string;

  @Column({ type: DataType.STRING, allowNull: true })
  fiat_image: string;

  @Column({ type: DataType.STRING, allowNull: true })
  native_coin_price: string;

  @Column({
    type: DataType.TINYINT,
    allowNull: true,
  })
  for_swap: 0 | 1;

  @Column({ type: DataType.STRING, allowNull: true })
  token_standard: string;
}
