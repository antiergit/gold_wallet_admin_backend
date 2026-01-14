import { Column, DataType, Model, Table } from 'sequelize-typescript';

@Table({
  tableName: 'otc_controls',
  timestamps: false,
})
export class OtcControls extends Model<OtcControls> {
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
    comment: 'Control name/identifier',
  })
  name: string;

  @Column({
    type: DataType.STRING,
    allowNull: true,
    comment: 'Control value/setting',
  })
  value: string;

  @Column({
    type: DataType.TEXT,
    allowNull: true,
    comment: 'Description of the control',
  })
  description: string;

  @Column({
    type: DataType.ENUM('enabled', 'disabled'),
    allowNull: false,
    defaultValue: 'enabled',
    comment: 'Control status',
  })
  status: string;

  @Column({
    type: DataType.STRING,
    allowNull: true,
    comment: 'Control category/group',
  })
  category: string;

  @Column({
    type: DataType.INTEGER,
    allowNull: true,
    comment: 'Sort order for display',
  })
  sort_order: number;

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

export default OtcControls; 