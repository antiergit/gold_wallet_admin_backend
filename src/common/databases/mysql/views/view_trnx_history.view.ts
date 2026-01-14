import { Column, DataType, Model, Table } from 'sequelize-typescript';

@Table({
  tableName: 'view_trnx_history', // Match with DB.view_trnx_history
  timestamps: false, // No Sequelize timestamps as per your current definition
})
export class TrnxHistoryList extends Model {
  @Column({ type: DataType.INTEGER, allowNull: true })
  tx_id: number;

  @Column({ type: DataType.INTEGER, allowNull: true })
  user_id: number;

  @Column({
    type: DataType.ENUM(
      'none',
      'internal',
      'deposit',
      'withdraw',
      'smartcontractinteraction',
      'swap',
      'reward',
    ),
    allowNull: true,
  })
  type:
    | 'none'
    | 'internal'
    | 'deposit'
    | 'withdraw'
    | 'smartcontractinteraction'
    | 'swap'
    | 'reward';

  @Column({
    type: DataType.ENUM('APP', 'EXNG'),
    allowNull: true,
  })
  req_type: 'APP' | 'EXNG';

  @Column({ type: DataType.STRING, allowNull: true })
  from_address: string;

  @Column({ type: DataType.STRING, allowNull: true })
  to_address: string;

  @Column({ type: DataType.STRING, allowNull: true })
  tx_hash: string;

  @Column({ type: DataType.STRING, allowNull: true })
  tx_raw: string;

  @Column({
    type: DataType.ENUM(
      'complete',
      'unconfirmed',
      'confirmed',
      'failed',
      'pending',
      'signed',
      'rejected',
      'in-progress',
      'approved',
      'cancelled',
    ),
    allowNull: true,
  })
  status:
    | 'complete'
    | 'unconfirmed'
    | 'confirmed'
    | 'failed'
    | 'pending'
    | 'signed'
    | 'rejected'
    | 'in-progress'
    | 'approved'
    | 'cancelled';

  @Column({
    type: DataType.ENUM('FAILED', 'CONFIRMED'),
    allowNull: true,
  })
  blockchain_status: 'FAILED' | 'CONFIRMED';

  @Column({ type: DataType.INTEGER, allowNull: true })
  coin_id: number;

  @Column({ type: DataType.DOUBLE, allowNull: true })
  amount: number;

  @Column({ type: DataType.INTEGER, allowNull: true })
  block_number: number;

  @Column({ type: DataType.STRING, allowNull: true })
  block_hash: string;

  @Column({
    type: DataType.ENUM('slow', 'average', 'fast'),
    allowNull: true,
  })
  speedup: 'slow' | 'average' | 'fast';

  @Column({ type: DataType.INTEGER, allowNull: true })
  nonce: number;

  @Column({ type: DataType.INTEGER, allowNull: true })
  gas_limit: number;

  @Column({ type: DataType.INTEGER, allowNull: true })
  gas_price: number;

  @Column({ type: DataType.STRING, allowNull: true })
  created_at: string;

  @Column({ type: DataType.STRING, allowNull: true })
  updated_at: string;

  @Column({ type: DataType.STRING, allowNull: true })
  coin_name: string;

  @Column({ type: DataType.STRING, allowNull: true })
  coin_symbol: string;

  @Column({ type: DataType.STRING, allowNull: true })
  price_source_slug: string;

  @Column({ type: DataType.STRING, allowNull: true })
  coin_image: string;

  @Column({ type: DataType.STRING, allowNull: true })
  coin_family: string;

  @Column({ type: DataType.BOOLEAN, allowNull: true })
  is_token: boolean;

  @Column({ type: DataType.STRING, allowNull: true })
  token_address: string;

  @Column({ type: DataType.STRING, allowNull: true })
  decimals: string;

  @Column({ type: DataType.INTEGER, allowNull: true })
  managed_by: number;

  @Column({
    type: DataType.ENUM('active', 'inactive', 'deleted'),
    allowNull: true,
  })
  coin_status: 'active' | 'inactive' | 'deleted';

  @Column({ type: DataType.DOUBLE, allowNull: true })
  coin_price: number;

  @Column({ type: DataType.DOUBLE, allowNull: true })
  fee_coin_price: number;

  @Column({ type: DataType.STRING, allowNull: true })
  fiat_currency: string;

  @Column({ type: DataType.INTEGER, allowNull: true })
  fiat_id: number;

  @Column({ type: DataType.STRING, allowNull: true })
  fiat_full_name: string;

  @Column({ type: DataType.STRING, allowNull: true })
  fiat_symbol: string;

  @Column({ type: DataType.STRING, allowNull: true })
  fiat_image: string;

  @Column({ type: DataType.INTEGER, allowNull: true })
  fee_fiat_id: number;

  @Column({ type: DataType.STRING, allowNull: true })
  fee_fiat_full_name: string;

  @Column({ type: DataType.STRING, allowNull: true })
  fee_fiat_symbol: string;

  @Column({ type: DataType.STRING, allowNull: true })
  fee_fiat_image: string;
}
