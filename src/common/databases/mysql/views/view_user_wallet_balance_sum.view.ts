import { Column, DataType, Model, Table } from 'sequelize-typescript';

@Table({
  tableName: 'view_user_wallet_balance_sum', // Matches DB.view_user_wallet_balance_sum
  timestamps: false, // No Sequelize timestamps
})
export class UserWalletBalanceSum extends Model<UserWalletBalanceSum> {
  @Column({
    type: DataType.INTEGER,
    allowNull: true,
    primaryKey: true, // Indicates this is the primary key
  })
  user_id: number;

  @Column({
    type: DataType.DOUBLE,
    allowNull: true,
  })
  total_amount: number;

  @Column({
    type: DataType.DOUBLE,
    allowNull: true,
  })
  fiat_id: number;

  @Column({
    type: DataType.STRING,
    allowNull: true,
  })
  fiat_currency: string;
}
