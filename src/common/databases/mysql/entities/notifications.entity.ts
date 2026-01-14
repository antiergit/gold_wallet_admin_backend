import { Table, Column, Model, DataType } from 'sequelize-typescript';

enum NotificationFormatEnum {
  HTML = 'html',
  TEXT = 'text',
}

enum NotificationTypeEnum {
  DEPOSIT = 'Deposit',
  WITHDRAW = 'Withdraw',
  SWAP = 'Swap',
  ADMIN = 'Admin',
  PRICE_ALERT = 'Price Alert',
  REWARD = 'Reward',
  CROSS_CHAIN_SWAP = 'Cross chain Swap',
}

enum NotificationStatusEnum {
  READ = 'read',
  UNREAD = 'unread',
}

@Table({
  tableName: 'notifications',
  timestamps: false,
})
export class Notification extends Model<Notification> {
  @Column({
    type: DataType.INTEGER,
    allowNull: false,
    primaryKey: true,
    autoIncrement: true,
  })
  notification_id: number;

  @Column({
    type: DataType.STRING,
    allowNull: false,
  })
  message: string;

  @Column({
    type: DataType.DOUBLE,
    allowNull: false,
  })
  amount: number;

  @Column({
    type: DataType.INTEGER,
    allowNull: true,
  })
  from_user_id: number;

  @Column({
    type: DataType.INTEGER,
    allowNull: true,
  })
  to_user_id: number;

  @Column({
    type: DataType.ENUM(...Object.values(NotificationTypeEnum)),
    allowNull: true,
  })
  notification_type: NotificationTypeEnum;

  @Column({
    type: DataType.INTEGER,
    allowNull: true,
  })
  tx_id: number;

  @Column({
    type: DataType.STRING,
    allowNull: true,
  })
  tx_type: string;

  @Column({
    type: DataType.STRING,
    allowNull: true,
  })
  coin_symbol: string;

  @Column({
    type: DataType.INTEGER,
    allowNull: true,
  })
  coin_id: number;

  @Column({
    type: DataType.INTEGER,
    allowNull: true,
  })
  view_status: number;

  @Column({
    type: DataType.INTEGER,
    allowNull: true,
  })
  resent_count: number;

  @Column({
    type: DataType.STRING,
    allowNull: true,
  })
  state: string;

  @Column({
    type: DataType.INTEGER,
    allowNull: true,
  })
  admin_notification_id: number;

  @Column({
    type: DataType.DATE,
    allowNull: true,
  })
  created_at: Date;

  @Column({
    type: DataType.DATE,
    allowNull: true,
  })
  updated_at: Date;

  // @Column({
  //   type: DataType.ENUM(...Object.values(NotificationFormatEnum)),
  //   allowNull: true,
  //   defaultValue: NotificationFormatEnum.TEXT,
  // })
  // format: NotificationFormatEnum;

  @Column({
    type: DataType.JSON,
    allowNull: true,
  })
  coin_price_in_usd: JSON;

  @Column({
    type: DataType.STRING,
    allowNull: true,
  })
  wallet_address: string;

  @Column({
    type: DataType.STRING,
    allowNull: true,
  })
  from_address: string;

  @Column({
    type: DataType.STRING,
    allowNull: true,
  })
  to_address: string;

  @Column({
    type: DataType.TINYINT,
    allowNull: true,
  })
  coin_family: number;
}
export default Notification;