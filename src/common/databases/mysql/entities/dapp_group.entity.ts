import { Table, Column, Model, DataType, HasMany } from 'sequelize-typescript';
import { Dapps } from './dapp.entity';

@Table({
  tableName: 'dapp_groups',
  timestamps: false,
})
export class DappGroup extends Model<DappGroup> {
  @Column({
    type: DataType.INTEGER,
    allowNull: false,
    primaryKey: true,
    autoIncrement: true,
  })
  id: number;

  @Column({
    type: DataType.TEXT,
    allowNull: false,
  })
  name: string;

  @Column({
    type: DataType.STRING,
    allowNull: false,
  })
  image: string;

  @Column({
    type: DataType.DATE,
    allowNull: true,
    field: 'created_at',
  })
  created_at: Date;

  @Column({
    type: DataType.DATE,
    allowNull: true,
    field: 'updated_at',
  })
  updatedAt: Date;

  @HasMany(() => Dapps, {
    foreignKey: 'dapp_group_id',
    as: 'data',
  })
  data: Dapps[];
}
export default DappGroup;
