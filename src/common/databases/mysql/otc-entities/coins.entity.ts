import { Table, Column, DataType, Model, Index } from 'sequelize-typescript';

@Table({
  tableName: 'coins',
  timestamps: false,
  indexes: [
    { unique: true, fields: ['coin_id'] },
    { unique: false, fields: ['coin_symbol'] },
  ],
})
export class OtcCoins extends Model<OtcCoins> {
  @Column({
    type: DataType.INTEGER,
    allowNull: false,
    primaryKey: true,
    autoIncrement: true,
  })
  coin_id!: number;

  @Column({
    type: DataType.STRING,
    allowNull: false,
  })
  coin_name!: string;

  @Column({
    type: DataType.STRING,
    allowNull: false,
  })
  coin_symbol!: string;

  @Column({
    type: DataType.STRING,
    allowNull: true,
  })
  coin_image!: string | null;

  @Column({
    type: DataType.TINYINT,
    allowNull: false,
  })
  coin_family!: number;

  @Column({
    type: DataType.INTEGER,
    allowNull: true,
  })
  otc_enable!: number | null;

  @Column({
    type: DataType.TINYINT,
    allowNull: true,
  })
  coin_status!: number | null;

  @Column({
    type: DataType.DOUBLE,
    allowNull: true,
  })
  decimals!: number | null;

  @Column({
    type: DataType.INTEGER,
    allowNull: true,
  })
  is_liquidity!: number | null;

  @Column({
    type: DataType.INTEGER,
    allowNull: true,
  })
  is_tradable!: number | null;

  @Column({
    type: DataType.INTEGER,
    allowNull: true,
  })
  lmnl_adrs!: number | null;

  @Column({
    type: DataType.DOUBLE,
    allowNull: true,
  })
  min!: number | null;

  @Column({
    type: DataType.DOUBLE,
    allowNull: true,
  })
  max!: number | null;

  @Column({
    type: DataType.INTEGER,
    allowNull: true,
  })
  is_buy_sell!: number | null;

  @Column({
    type: DataType.INTEGER,
    allowNull: true,
  })
  is_buy!: number | null;

  @Column({
    type: DataType.INTEGER,
    allowNull: true,
  })
  is_sell!: number | null;

  @Column({
    type: DataType.INTEGER,
    allowNull: true,
  })
  cmc_id!: number | null;

  @Column({
    type: DataType.TINYINT,
    allowNull: true,
  })
  is_token!: number | null;

  @Column({
    type: DataType.STRING,
    allowNull: true,
  })
  token_type!: string | null;

  @Column({
    type: DataType.STRING,
    allowNull: true,
  })
  token_address!: string | null;

  @Column({
    type: DataType.DATE,
    allowNull: true,
    field: 'created_at',
  })
  created_at!: Date | null;

  @Column({
    type: DataType.DATE,
    allowNull: true,
    field: 'updated_at',
  })
  updated_at!: Date | null;
}

export default OtcCoins;

