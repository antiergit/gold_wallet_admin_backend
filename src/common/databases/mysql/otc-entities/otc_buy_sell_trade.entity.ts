import { Table, Column, DataType, Model, ForeignKey, BelongsTo } from 'sequelize-typescript';
import OtcCoins from './coins.entity';

@Table({
  tableName: 'buy_sell_trades',
  timestamps: false,
})
export class OtcBuySellTrade extends Model<OtcBuySellTrade> {
  @Column({
    type: DataType.INTEGER,
    allowNull: false,
    primaryKey: true,
    autoIncrement: true,
  })
  id!: number;

  @Column({ type: DataType.INTEGER, allowNull: false })
  user_id!: number;

  @Column({ type: DataType.STRING, allowNull: true })
  from_adrs!: string | null;

  @Column({ type: DataType.STRING, allowNull: true })
  to_adrs!: string | null;

  @Column({ type: DataType.STRING, allowNull: true })
  type!: string | null; // buy/sell

  @Column({ type: DataType.STRING, allowNull: true })
  pay_amount!: string | null;

  @ForeignKey(() => OtcCoins)
  @Column({ type: DataType.INTEGER, allowNull: true })
  pay_coin_id!: number | null;

  @Column({ type: DataType.STRING, allowNull: true })
  pay_fiat_price!: string | null;

  @Column({ type: DataType.STRING, allowNull: true })
  receive_amount!: string | null;

  @Column({ type: DataType.STRING, allowNull: true })
  receive_fiat_price!: string | null;

  @Column({ type: DataType.INTEGER, allowNull: true })
  receive_coin_id!: number | null;

  @Column({ type: DataType.STRING, allowNull: true })
  fee!: string | null;

  @Column({ type: DataType.STRING, allowNull: true })
  status!: string | null; // pending/completed/failed

  @Column({ type: DataType.DATE, allowNull: true, field: 'created_at' })
  created_at!: Date | null;

  @Column({ type: DataType.STRING, allowNull: true })
  trnx_id!: string | null;

  @Column({ type: DataType.STRING, allowNull: true })
  receiving_trnx_id!: string | null;

  @Column({ type: DataType.STRING, allowNull: true })
  sequence_id!: string | null;

  @Column({ type: DataType.STRING, allowNull: true })
  fiat_type!: string | null;

  @Column({ type: DataType.STRING, allowNull: true })
  fiat_symbol!: string | null;

  @Column({ type: DataType.STRING, allowNull: true })
  receiving_address!: string | null;

  @Column({ type: DataType.DATE, allowNull: true, field: 'updated_at' })
  updated_at!: Date | null;

  @BelongsTo(() => OtcCoins, 'pay_coin_id')
  pay_coin!: OtcCoins;
}

export default OtcBuySellTrade;

