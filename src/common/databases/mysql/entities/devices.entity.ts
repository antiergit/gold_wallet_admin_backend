import { Column, DataType, Model, Table } from 'sequelize-typescript';

@Table({
  tableName: 'devices',
  timestamps: false,
})
export class Devices extends Model<Devices> {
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
    type: DataType.STRING(255),
    allowNull: true,
    unique: true,
  })
  device_id: string;

  @Column({
    type: DataType.STRING(255),
    allowNull: true,
  })
  wallet_address: string;

  @Column({
    type: DataType.STRING(255),
    allowNull: true,
  })
  coin_family: string;

  @Column({
    type: DataType.INTEGER,
    allowNull: false,
    defaultValue: 0,
  })
  status: number;

  @Column({
    type: DataType.ENUM('0', '1'),
    allowNull: false,
    defaultValue: '0',
  })
  push_notification_enabled: string;

  @Column({
    type: DataType.ENUM('0', '1'),
    allowNull: false,
    defaultValue: '0',
  })
  banner_notification_enabled: string;

  @Column({
    type: DataType.ENUM('0', '1'),
    allowNull: false,
    defaultValue: '0',
  })
  send_received_notification_enabled: string;

  @Column({
    type: DataType.STRING(255),
    allowNull: true,
  })
  device_token: string;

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

export default Devices;
