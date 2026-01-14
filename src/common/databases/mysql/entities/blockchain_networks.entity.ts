import { Column, DataType, Model, Table } from 'sequelize-typescript';
import { BLOCKCHAIN_NETWORKS_STATUS } from 'src/constants/enums';

@Table({
  tableName: 'blockchain_networks',
  timestamps: false,
})
export class BlockchainNetworks extends Model<BlockchainNetworks> {
  @Column({
    type: DataType.INTEGER,
    autoIncrement: true,
    allowNull: false,
    primaryKey: true,
  })
  id: number;

  @Column({
    type: DataType.STRING,
    allowNull: false,
  })
  name: string;

  @Column({
    type: DataType.ENUM(...Object.values(BLOCKCHAIN_NETWORKS_STATUS)),
    allowNull: false,
    defaultValue: BLOCKCHAIN_NETWORKS_STATUS.AVAILABLE,
  })
  health_status: string;

  @Column({
    type: DataType.STRING,
    allowNull: false,
  })
  transaction_volume: string;

  @Column({
    type: DataType.INTEGER, // Change from DataType.STRING to DataType.INTEGER
    allowNull: false,
  })
  balance: number;

  @Column({
    type: DataType.INTEGER, // Change from DataType.STRING to DataType.INTEGER
    allowNull: false,
  })
  swaps: number;

  @Column({
    type: DataType.STRING,
    allowNull: true,
  })
  symbol: string;

  @Column({
    type: DataType.STRING,
    allowNull: true,
  })
  coin_family: string;

  @Column({
    type: DataType.INTEGER,
    allowNull: true,
  })
  chain_id: number;

  @Column({
    type: DataType.TEXT,
    allowNull: true,
  })
  image: string;

  @Column({
    type: DataType.INTEGER,
    allowNull: true,
  })
  native_coin_id: number;

  @Column({
    type: DataType.ENUM('0', '1'),
    allowNull: true,
  })
  support_token: string;

  @Column({
    type: DataType.TEXT,
    allowNull: true,
  })
  rpc_url: string;

  @Column({
    type: DataType.TEXT,
    allowNull: true,
  })
  explorer: string;

  @Column({
    type: DataType.TEXT,
    allowNull: true,
  })
  website: string;

  @Column({
    type: DataType.ENUM('evm', 'non-evm'),
    allowNull: true,
  })
  type: string;

  // @Column({
  //   type:  DataType.INTEGER,
  //   allowNull: true,
  // })
  // on_off_ramp: number;

  @Column({
    type: DataType.ENUM('testnet', 'mainnet'),
    allowNull: true,
  })
  server: string;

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
export default BlockchainNetworks;
