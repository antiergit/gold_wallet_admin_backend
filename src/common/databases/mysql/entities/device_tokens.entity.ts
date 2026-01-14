import {
  BelongsTo,
  Column,
  DataType,
  Model,
  Table,
} from 'sequelize-typescript';
import Users from './users.entity';

@Table({
  tableName: 'device_tokens',
  timestamps: false,
})
export class DeviceTokens extends Model<DeviceTokens> {
  @Column({
    type: DataType.INTEGER,
    autoIncrement: true,
    primaryKey: true,
    allowNull: false,
  })
  id: number;

  @Column({
    type: DataType.INTEGER,
    allowNull: true,
  })
  user_id: number;

  @Column({
    type: DataType.STRING,
    allowNull: true,
    unique: true,
  })
  device_id: string;

  @Column({
    type: DataType.TEXT,
    allowNull: true,
    unique: true,
  })
  device_token: string;

  @Column({
    type: DataType.STRING,
    allowNull: true,
  })
  address: string;

  @Column({
    type: DataType.TINYINT,
    allowNull: true,
  })
  coin_family: number;

  @Column({
    type: DataType.TINYINT,
    allowNull: true,
  })
  status: number;

  @Column({
    type: DataType.INTEGER,
    allowNull: true,
  })
  push: string;

  @Column({
    type: DataType.STRING,
    allowNull: true,
  })
  language: string;

  @Column({
    type: DataType.STRING,
    allowNull: true,
  })
  fiat_currency: string;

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

  @BelongsTo(() => Users, {
    foreignKey: 'user_id',
    targetKey: 'user_id',
  })
  user: Users;
}
export default DeviceTokens;
