import { Column, DataType, Model, Table } from 'sequelize-typescript';

@Table({
  tableName: 'admin_activity_logs',
  timestamps: false,
})
export class AdminActivityLog extends Model<AdminActivityLog> {
  @Column({
    type: DataType.INTEGER,
    allowNull: false,
    autoIncrement: true,
    primaryKey: true,
  })
  id: number;

  @Column({
    type: DataType.INTEGER,
    allowNull: false,
  })
  admin_id: number;

  @Column({
    type: DataType.STRING,
    allowNull: false,
  })
  module: string;

  @Column({
    type: DataType.STRING,
    allowNull: true,
  })
  action: string;

  @Column({
    type: DataType.STRING,
    allowNull: true,
  })
  message: string;

  @Column({
    type: DataType.STRING,
    allowNull: true,
  })
  reference_id: string;

  @Column({
    type: DataType.STRING,
    allowNull: true,
  })
  login_ip: string;

  @Column({
    type: DataType.DATE,
    allowNull: true,
    defaultValue: DataType.NOW,
    validate: {},
    field: 'created_at',
  })
  created_at: Date;

  @Column({
    type: DataType.DATE,
    allowNull: true,
    defaultValue: DataType.NOW,
    validate: {},
    field: 'updated_at',
  })
  updated_at: Date;
}

export default AdminActivityLog;
