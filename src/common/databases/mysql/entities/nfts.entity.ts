import { Table, Column, Model, DataType } from 'sequelize-typescript';

@Table({
  tableName: 'nfts',
  timestamps: false,
})
export class NftListing extends Model<NftListing> {
  @Column({
    type: DataType.INTEGER,
    allowNull: false,
    primaryKey: true,
    autoIncrement: true,
  })
  id: number;

  @Column({
    type: DataType.INTEGER,
    allowNull: false,
  })
  coin_id: number;

  @Column({
    type: DataType.STRING,
    allowNull: false,
  })
  wallet_address: string;

  @Column({
    type: DataType.STRING,
    allowNull: false,
  })
  coin_family: string;

  @Column({
    type: DataType.STRING,
    allowNull: false,
  })
  token_address: string;

  @Column({
    type: DataType.STRING,
    allowNull: true,
  })
  block_number: string;

  @Column({
    type: DataType.STRING,
    allowNull: true,
  })
  owner_of: string;

  @Column({
    type: DataType.STRING,
    allowNull: true,
  })
  token_hash: string;

  @Column({
    type: DataType.STRING,
    allowNull: true,
  })
  amount: string;

  @Column({
    type: DataType.STRING,
    allowNull: true,
  })
  contract_type: string;

  @Column({
    type: DataType.STRING,
    allowNull: true,
  })
  name: string;

  @Column({
    type: DataType.STRING,
    allowNull: true,
  })
  symbol: string;

  @Column({
    type: DataType.STRING,
    allowNull: true,
  })
  token_uri: string;

  @Column({
    type: DataType.TEXT,
    allowNull: true,
  })
  metadata: string;

  @Column({
    type: DataType.STRING,
    allowNull: true,
  })
  last_token_uri_sync: string;

  @Column({
    type: DataType.STRING,
    allowNull: true,
  })
  last_metadata_sync: string;

  @Column({
    type: DataType.STRING,
    allowNull: true,
  })
  minter_address: string;

  @Column({
    type: DataType.STRING,
    allowNull: true,
  })
  possible_spam: string;

  @Column({
    type: DataType.STRING,
    allowNull: true,
  })
  token_id: string;

  @Column({
    type: DataType.STRING,
    allowNull: true,
  })
  image: string;

  @Column({
    type: DataType.ENUM('active', 'pending'),
    allowNull: true,
  })
  status: 'active' | 'pending';

  @Column({
    type: DataType.STRING,
    allowNull: true,
  })
  block_number_minted: string;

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
}
export default NftListing;
