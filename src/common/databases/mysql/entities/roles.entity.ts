import {
  BelongsTo,
  BelongsToMany,
  Column,
  DataType,
  ForeignKey,
  Model,
  Table,
} from 'sequelize-typescript';
import Permissions from './permissions.entity';
import RolePermissions from './roles_permissions.entity';
import { NOW } from 'sequelize';
import Admin from './admin.entity';

@Table({
  tableName: 'roles',
  timestamps: false,
})
export class Roles extends Model<Roles> {
  @Column({
    type: DataType.INTEGER,
    primaryKey: true,
    autoIncrement: true,
    allowNull: false,
  })
  id: number;

  @Column({
    type: DataType.STRING,
    allowNull: false,
  })
  name: string;

  @Column({
    type: DataType.STRING,
    allowNull: false,
  })
  role: string;

  @Column({
    type: DataType.JSON,
    allowNull: false,
  })
  permission_ids: number[];

  @ForeignKey(() => Admin)
  @Column({
    type: DataType.INTEGER,
    allowNull: true,
  })
  user_id: number;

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


  @BelongsToMany(() => Permissions, () => RolePermissions)
  permissions: Permissions[];
}

export default Roles;
