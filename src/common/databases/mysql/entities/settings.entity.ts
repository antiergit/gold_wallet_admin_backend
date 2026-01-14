import { Column, DataType, Model, Table } from 'sequelize-typescript';

@Table({
  tableName: 'settings',
  timestamps: false,
})
export class Settings extends Model<Settings> {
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
  title: string;

  @Column({
    type: DataType.STRING,
    allowNull: true,
  })
  value: string;

  @Column({
    type: DataType.STRING,
    allowNull: true,
  })
  type: string;
  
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
export default Settings;