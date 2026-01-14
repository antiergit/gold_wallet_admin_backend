import { Table, Column, Model, DataType } from 'sequelize-typescript';

@Table({
  tableName: 'custom_tokens',
  timestamps: false,
})
export class CustomToken extends Model<CustomToken> {
  @Column({
    type: DataType.INTEGER,
    allowNull: false,
    primaryKey: true,
    autoIncrement: true,
  })
  id: number;

  @Column({
    type: DataType.INTEGER,
    allowNull: false,
  })
  coin_id: number;

  @Column({
    type: DataType.INTEGER,
    allowNull: true,
  })
  user_id: number;

  @Column({
    type: DataType.TINYINT,
    allowNull: true,
    defaultValue: 1, // 1: active, 0: deleted
  })
  status: number;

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
  updated_at: Date;
}
export default CustomToken;