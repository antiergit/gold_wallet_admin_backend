import { Column, DataType, Table, Model } from 'sequelize-typescript';
@Table({
  tableName: 'rpc_url',
  timestamps: false,
})
export class RpcUrl extends Model<RpcUrl> {
  @Column({
    type: DataType.INTEGER,
    allowNull: false,
    primaryKey: true,
    autoIncrement: true,
  })
  id: number;

  @Column({
    type: DataType.STRING,
    allowNull: false,
  })
  blockchain: string;

  @Column({
    type: DataType.STRING,
    allowNull: true,
  })
  url: string;

  @Column({
    type: DataType.ENUM('testnet', 'mainnet'),
    allowNull: true,
  })
  server_type: string;

  @Column({
    type: DataType.ENUM('active', 'inactive'),
    allowNull: true,
  })
  status: string;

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
export default RpcUrl;