import {
  BelongsTo,
  Column,
  DataType,
  ForeignKey,
  Model,
  Table,
} from 'sequelize-typescript';
import Admin from './admin.entity';
import { NOW } from 'sequelize';
import Permissions from './permissions.entity';

@Table({
  tableName: 'admin_permissions',
  timestamps: false,
})
export class AdminPermissions extends Model<AdminPermissions> {
  @Column({
    type: DataType.INTEGER,
    allowNull: false,
    autoIncrement: true,
    primaryKey: true,
  })
  id: number;

  @ForeignKey(() => Admin)
  @Column({
    type: DataType.INTEGER,
    allowNull: false,
  })
  admin_id: number;

  @ForeignKey(() => Permissions)
  @Column({
    type: DataType.INTEGER,
    allowNull: false,
  })
  permission_id: number;

  @Column({
    type: DataType.STRING,
    allowNull: false,
  })
  module: string;

  @Column({
    type: DataType.ENUM('READ', 'READ_WRITE'),
    allowNull: false,
  })
  access: string;

  @Column({
    type: DataType.INTEGER,
    allowNull: false,
    defaultValue: 0,
  })
  status: number;

  @Column({
    type: DataType.DATE,
    defaultValue: NOW,
  })
  created_at: Date;

  @Column({
    type: DataType.DATE,
    defaultValue: NOW,
  })
  updated_at: Date;

  @BelongsTo(() => Admin, {
    foreignKey: 'admin_id',
    targetKey: 'id',
    as: 'admin',
  })
  admin: Admin;

  @BelongsTo(() => Permissions, {
    foreignKey: 'permission_id',
    targetKey: 'id',
    as: 'permission',
  })
  permission: Permissions;
}

export default AdminPermissions;
