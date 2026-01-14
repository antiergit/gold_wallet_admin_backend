import {
  BelongsTo,
  Column,
  DataType,
  ForeignKey,
  Model,
  Table,
} from 'sequelize-typescript';
import { AddressBook } from './address_book.entity';
import { Coins } from './coins.entity';

@Table({
  tableName: 'address_books_wallets',
  timestamps: true,
})
export class AddressBookWallets extends Model<AddressBookWallets> {
  @Column({
    type: DataType.INTEGER,
    autoIncrement: true,
    primaryKey: true,
  })
  id: number;

  @ForeignKey(() => AddressBook)
  @Column({
    type: DataType.INTEGER,
    allowNull: true,
  })
  address_book_id: number;

  @Column({
    type: DataType.STRING,
    allowNull: true,
  })
  wallet_address: string;

  @Column({
    type: DataType.STRING,
    allowNull: true,
  })
  name: string;

  @Column({
    type: DataType.TINYINT,
    allowNull: true,
  })
  coin_family: number;
  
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
  
  // @ForeignKey(() => Coins)
  // @Column({
  //   type: DataType.INTEGER,
  //   allowNull: true,
  // })
  // coin_id: number;

  @BelongsTo(() => AddressBook, { onDelete: 'CASCADE' })
  book_data: AddressBook;

  // @BelongsTo(() => Coins, { onDelete: 'CASCADE' })
  // coin_data: Coins;
}

export default AddressBookWallets;
