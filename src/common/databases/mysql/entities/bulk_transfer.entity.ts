import { Column, DataType, HasMany, Model, Table } from 'sequelize-typescript';
import BulkTransferItems from './bulk_transfer_items.entity';

@Table({
  tableName: 'bulk_transfers',
  timestamps: false,
})
class BulkTransfer extends Model<BulkTransfer> {
  @Column({
    type: DataType.INTEGER,
    autoIncrement: true,
    allowNull: false,
    primaryKey: true,
  })
  id: number;

  @Column({ type: DataType.INTEGER, allowNull: false })
  user_id: number;

  @Column({ type: DataType.DOUBLE, allowNull: false })
  total_amount: string;

  @Column({ type: DataType.STRING, allowNull: false, unique: true })
  fee: string;

  @Column({ type: DataType.INTEGER, allowNull: false, defaultValue: 0 })
  total_addresses: number;

  @Column({ type: DataType.DATE, allowNull: true, field: 'created_at' })
  created_at: Date;

  @Column({ type: DataType.DATE, allowNull: true, field: 'updated_at' })
  updated_at: Date;

  // Relationships
  @HasMany(() => BulkTransferItems, { foreignKey: 'bulk_transfer_id' })
  items: BulkTransferItems[];
}
export default BulkTransfer;
