import { BelongsTo, Column, DataType, Model, Table } from 'sequelize-typescript';
import BulkTransfer from './bulk_transfer.entity';

@Table({
  tableName: 'bulk_transfer_items',
  timestamps: false,
})
class BulkTransferItems extends Model<BulkTransferItems> {
  @Column({
    type: DataType.INTEGER,
    autoIncrement: true,
    allowNull: false,
    primaryKey: true,
  })
  id: number;

  @Column({ type: DataType.INTEGER, allowNull: false })
  bulk_transfer_id: number;

  @Column({ type: DataType.STRING, allowNull: false })
  address: string;

  @Column({ type: DataType.DOUBLE, allowNull: false })
  amount: number;

  @Column({ type: DataType.STRING, allowNull: true })
  trnx_hash: string;


  @Column({ type: DataType.JSON, allowNull: true })
  metadata: any;

  @Column({ type: DataType.DATE, allowNull: true, field: 'created_at' })
  created_at: Date;

  @Column({ type: DataType.DATE, allowNull: true, field: 'updated_at' })
  updated_at: Date;

  @BelongsTo(() => BulkTransfer, { foreignKey: 'bulk_transfer_id' })
  bulk_transfer: BulkTransfer;
}

export default BulkTransferItems;