import { Column, DataType, HasOne, Model, Table } from 'sequelize-typescript';
import { CustomToken } from './custom_token.entity';
import CoinsMarkets from './coins_markets.entity';
import { NftListing } from './nfts.entity';

@Table({
  tableName: 'coins',
  timestamps: false,
  indexes: [
    {
      unique: false,
      fields: ['coin_name'],
    },
    {
      unique: false,
      fields: ['coin_symbol'],
    },
    // {
    //   unique: true,
    //   fields: ['price_source_slug'],
    // },
    {
      unique: false,
      fields: ['coin_family'],
    },
    {
      unique: false,
      fields: ['is_token'],
    },
    {
      unique: false,
      fields: ['token_address'],
    },
    {
      unique: false,
      fields: ['coin_status'],
    },
    {
      unique: false,
      fields: ['added_by'],
    },
    // {
    //   unique: false,
    //   fields: ['default_wallet'],
    // },
    {
      unique: false,
      fields: ['for_swap'],
    },
    // {
    //   unique: false,
    //   fields: ['price_source'],
    // },
  ],
})
export class Coins extends Model<Coins> {
  @Column({
    type: DataType.INTEGER,
    allowNull: false,
    autoIncrement: true,
    primaryKey: true,
  })
  coin_id: number;

  @Column({
    type: DataType.STRING(255),
    allowNull: false,
  })
  coin_name: string;

  @Column({
    type: DataType.STRING,
    allowNull: true,
  })
  coin_symbol: string;

  @Column({
    type: DataType.TINYINT,
    allowNull: true,
  })
  cross_chain_swap: number;

  // @Column({
  //   type: DataType.STRING,
  //   allowNull: true,
  // })
  // changly_id: string;

  @Column({
    type: DataType.STRING,
    allowNull: true,
  })
  coin_image: string;

  @Column({
    type: DataType.TINYINT,
    allowNull: true,
  })
  coin_family: number;

  @Column({
    type: DataType.TINYINT,
    allowNull: true,
  })
  is_default: number;

  @Column({
    type: DataType.INTEGER,
    allowNull: true,
  })
  is_token: number;

  @Column({
    type: DataType.STRING,
    allowNull: true,
  })
  token_type: string;

  @Column({
    type: DataType.STRING,
    allowNull: true,
  })
  token_address: string;

  @Column({
    type: DataType.DOUBLE,
    allowNull: true,
  })
  decimals: number;

  @Column({
    type: DataType.TINYINT,
    defaultValue:1
  })
  coin_status: number;

  @Column({
    type: DataType.ENUM('admin', 'user','swap'),
    allowNull: true,
  })
  added_by: string;

  @Column({
    type: DataType.INTEGER,
    allowNull: true,
  })
  for_swap: number;

  @Column({
    type: DataType.INTEGER,
    allowNull: true,
  })
  cmc_id: number;
  
  @Column({
    type: DataType.INTEGER,
    allowNull: true,
  })
  is_on_cmc: number;


  @Column({
    type: DataType.JSON,
    allowNull: true,
  })
  cmc_info: JSON;

  @Column({
    type: DataType.JSON,
    allowNull: true,
  })
  price_performance_stats: JSON;

  @Column({
    type: DataType.DATE,
    allowNull: true,
    field: 'created_at',
  })
  created_at: Date;

  @Column({
    type: DataType.DATE,
    allowNull: true,
    field: 'updated_at',
  })
  updated_at: Date;

  // @HasOne(() => CustomToken, {
  //   foreignKey: 'coin_id',
  //   sourceKey: 'coin_id',
  //   as: 'customToken',
  // })
  // customToken: CustomToken;

  @HasOne(() => CoinsMarkets, {
    foreignKey: 'coin_id',
    sourceKey: 'coin_id',
    as: 'coins_markets',
  })
  coinsMarkets: CoinsMarkets;

  @HasOne(() => NftListing, {
    foreignKey: 'coin_id',
    sourceKey: 'coin_id',
    as: 'nfts',
  })
  nfts: NftListing;
}
export default Coins;
