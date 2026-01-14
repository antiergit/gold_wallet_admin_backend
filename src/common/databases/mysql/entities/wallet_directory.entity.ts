import { Column, DataType, Model, Table } from 'sequelize-typescript';

@Table({
  tableName: 'wallet_directory',
  timestamps: false,
})
export class WalletsDirectory extends Model<WalletsDirectory> {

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
    type: DataType.STRING,
    allowNull: true,
  })
  name: string;

  @Column({
    type: DataType.ENUM('hotwallet', 'coldwallet'),
    allowNull: true,
  })
  wallet_type: 'hotwallet' | 'coldwallet';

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
export default WalletsDirectory;