import { Column, DataType, Model, Table } from 'sequelize-typescript';

@Table({
  tableName: 'wallet_directory_contact',
  timestamps: false,
})
export class WalletAddress extends Model<WalletAddress> {
  @Column({
    type: DataType.INTEGER,
    primaryKey: true,
    autoIncrement: true,
    allowNull: false,
  })
  id: number;

  @Column({
    type: DataType.INTEGER,
    allowNull: false,
  })
  user_id: number;

  @Column({
    type: DataType.INTEGER,
    allowNull: true,
  })
  directory_id: number;

  @Column({
    type: DataType.STRING,
    allowNull: true,
  })
  coin_family: string;

  @Column({
    type: DataType.STRING,
    allowNull: true,
  })
  wallet_address: string;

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
export default WalletAddress;