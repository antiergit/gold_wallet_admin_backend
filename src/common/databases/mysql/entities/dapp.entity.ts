import { Column, DataType, Model, Table } from 'sequelize-typescript';

@Table({
  tableName: 'dapps',
  timestamps: false,
})
export class Dapps extends Model<Dapps> {
  @Column({
    type: DataType.INTEGER,
    primaryKey: true,
    autoIncrement: true,
    allowNull: false,
  })
  id: number;

  @Column({
    type: DataType.TINYINT,
    allowNull: false,
  })
  status: number;

  @Column({
    type: DataType.TEXT,
    allowNull: false,
  })
  about: string;

  @Column({
    type: DataType.STRING,
    allowNull: false,
  })
  image: string;

  @Column({
    type: DataType.STRING,
    allowNull: false,
  })
  url: string;

  @Column({
    type: DataType.STRING,
    allowNull: false,
  })
  dapp_name: string;

  @Column({
    type: DataType.INTEGER,
    allowNull: true,
  })
  dapp_group_id: number;

  @Column({
    type: DataType.TEXT,
    allowNull: true,
  })
  coin_family: string;

  @Column({
    type: DataType.DATE,
    allowNull: true,
    field: 'created_at',
  })
  created_at: Date;
}
export default Dapps;
