import { Table, Column, Model, DataType } from 'sequelize-typescript';

@Table({
  tableName: 'admin_notifications',
  timestamps: false,
})
export class Messages extends Model<Messages> {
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
  message: string;

  @Column({
    type: DataType.STRING,
    allowNull: true,
  })
  title: string;

  @Column({
    type: DataType.INTEGER,
    allowNull: true,
  })
  total_users: number;

  @Column({
    type: DataType.INTEGER,
    allowNull: true,
  })
  sent_users: number;

  @Column({
    type: DataType.STRING,
    allowNull: true,
  })
  users: string;

  @Column({
    type: DataType.ENUM('PENDING', 'PROCESSING', 'COMPLETED', 'FAILED'),
    allowNull: true,
  })
  status: 'PENDING' | 'PROCESSING' | 'COMPLETED' | 'FAILED';

  @Column({
    type: DataType.ENUM('banner', 'push'),
    allowNull: true,
  })
  message_type: 'banner' | 'push';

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
export default Messages;
