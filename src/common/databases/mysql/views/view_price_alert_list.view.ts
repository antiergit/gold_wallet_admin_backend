import { Column, DataType, Model, Table } from 'sequelize-typescript';

@Table({
  tableName: 'view_price_alert_list', // Replace with your actual table name
  timestamps: false, // Adjust if your table has timestamps
})
export class PriceAlertList extends Model {
  @Column({ type: DataType.INTEGER, allowNull: true })
  price_id: number;

  @Column({ type: DataType.INTEGER, allowNull: true })
  user_id: number;

  @Column({ type: DataType.INTEGER, allowNull: true })
  coin_id: number;

  @Column({ type: DataType.STRING, allowNull: true })
  coin_name: string;

  @Column({ type: DataType.STRING, allowNull: true })
  coin_symbol: string;

  @Column({ type: DataType.STRING, allowNull: true })
  coin_image: string;

  @Column({ type: DataType.STRING, allowNull: true })
  coin_family: string;

  @Column({ type: DataType.STRING, allowNull: true })
  token_address: string;

  @Column({ type: DataType.STRING, allowNull: true })
  price_source_slug: string;

  @Column({ type: DataType.STRING, allowNull: true })
  fiat_currency: string;

  @Column({ type: DataType.DOUBLE, allowNull: true })
  current_price: number;

  @Column({ type: DataType.DOUBLE, allowNull: true })
  market_cap: number;

  @Column({ type: DataType.DOUBLE, allowNull: true })
  market_cap_rank: number;

  @Column({ type: DataType.DOUBLE, allowNull: true })
  high_24h: number;

  @Column({ type: DataType.DOUBLE, allowNull: true })
  low_24h: number;

  @Column({ type: DataType.DOUBLE, allowNull: true })
  price_change_24h: number;

  @Column({ type: DataType.DOUBLE, allowNull: true })
  price_change_percentage_24h: number;

  @Column({ type: DataType.DOUBLE, allowNull: true })
  circulating_supply: number;

  @Column({ type: DataType.STRING, allowNull: true })
  fiat_symbol: string;

  @Column({ type: DataType.STRING, allowNull: true })
  fiat_image: string;

  @Column({ type: DataType.STRING, allowNull: true })
  alert_amount: string;

  @Column({ type: DataType.STRING, allowNull: true })
  alert_status: string;

  @Column({ type: DataType.STRING, allowNull: true })
  created_at: string;

  @Column({ type: DataType.STRING, allowNull: true })
  updated_at: string;

  @Column({ type: DataType.STRING, allowNull: true })
  fiat_name: string;

  @Column({ type: DataType.STRING, allowNull: true })
  fiat_short_code: string;
}
