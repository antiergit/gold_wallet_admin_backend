import { Column, DataType, Model, Table } from 'sequelize-typescript';
@Table({
  tableName: 'view_user_wallet_list', // Matches DB.view_user_wallet_list
  timestamps: false, // No Sequelize timestamps
})
export class UserWalletList extends Model<UserWalletList> {
  @Column({
    type: DataType.INTEGER,
    allowNull: true,
    primaryKey: true, // Primary Key
  })
  id: number;

  @Column({
    type: DataType.INTEGER,
    allowNull: true,
  })
  wallet_id: number;

  @Column({
    type: DataType.INTEGER,
    allowNull: true,
  })
  user_id: number;

  @Column({
    type: DataType.STRING,
    allowNull: true,
  })
  wallet_name: string;

  @Column({
    type: DataType.STRING,
    allowNull: true,
  })
  wallet_address: string;

  @Column({
    type: DataType.INTEGER,
    allowNull: true,
  })
  coin_id: number;

  @Column({
    type: DataType.DOUBLE,
    allowNull: true,
  })
  balance: number;

  @Column({
    type: DataType.ENUM('active', 'inactive', 'deleted'),
    allowNull: true,
  })
  wallet_status: string;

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
    type: DataType.STRING,
    allowNull: true,
  })
  coin_image: string;

  @Column({
    type: DataType.STRING,
    allowNull: true,
  })
  coin_family: string;

  @Column({
    type: DataType.BOOLEAN,
    allowNull: true,
  })
  is_token: boolean;

  @Column({
    type: DataType.STRING,
    allowNull: true,
  })
  token_address: string;

  @Column({
    type: DataType.STRING,
    allowNull: true,
  })
  decimals: string;

  @Column({
    type: DataType.ENUM('active', 'inactive', 'deleted'),
    allowNull: true,
  })
  coin_status: string;

  @Column({
    type: DataType.STRING,
    allowNull: true,
  })
  price_source_slug: string;

  @Column({
    type: DataType.STRING,
    allowNull: true,
  })
  fiat_currency: string;

  @Column({
    type: DataType.DOUBLE,
    allowNull: true,
  })
  current_price: number;

  @Column({
    type: DataType.DOUBLE,
    allowNull: true,
  })
  market_cap: number;

  @Column({
    type: DataType.DOUBLE,
    allowNull: true,
  })
  market_cap_rank: number;

  @Column({
    type: DataType.DOUBLE,
    allowNull: true,
  })
  high_24h: number;

  @Column({
    type: DataType.DOUBLE,
    allowNull: true,
  })
  low_24h: number;

  @Column({
    type: DataType.DOUBLE,
    allowNull: true,
  })
  price_change_24h: number;

  @Column({
    type: DataType.DOUBLE,
    allowNull: true,
  })
  price_change_percentage_24h: number;

  @Column({
    type: DataType.DOUBLE,
    allowNull: true,
  })
  circulating_supply: number;

  @Column({
    type: DataType.INTEGER,
    allowNull: true,
  })
  fiat_id: number;

  @Column({
    type: DataType.STRING,
    allowNull: true,
  })
  fiat_full_name: string;

  @Column({
    type: DataType.STRING,
    allowNull: true,
  })
  fiat_symbol: string;

  @Column({
    type: DataType.STRING,
    allowNull: true,
  })
  fiat_image: string;

  @Column({
    type: DataType.DOUBLE,
    allowNull: true,
  })
  parent_price: number;

  @Column({
    type: DataType.INTEGER,
    allowNull: true,
  })
  parent_fiat_id: number;

  @Column({
    type: DataType.DOUBLE,
    allowNull: true,
  })
  fiat_amount: number;
}
