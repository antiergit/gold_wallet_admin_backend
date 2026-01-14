import {
  BelongsTo,
  Column,
  DataType,
  ForeignKey,
  HasMany,
  Model,
  Table,
} from 'sequelize-typescript';
import Roles from './roles.entity';
import AdminPermissions from './admin_permissions.entity';

@Table({
  tableName: 'admins',
  timestamps: false,
})
export class Admin extends Model<Admin> {
  @Column({
    type: DataType.INTEGER,
    allowNull: false,
    autoIncrement: true,
    primaryKey: true,
  })
  id: number;

  @Column({
    type: DataType.STRING,
    allowNull: false,
  })
  email: string;

  @Column({
    type: DataType.STRING,
    allowNull: false,
  })
  name: string;

  @Column({
    type: DataType.STRING,
    allowNull: false,
  })
  password: string;

  @Column({
    type: DataType.ENUM('admin', 'sub_admin'),
    allowNull: false,
  })
  role: string;

  @Column({
    type: DataType.CHAR(6),
    allowNull: true,
  })
  otp: string;

  @Column({
    type: DataType.CHAR(15),
    allowNull: true,
  })
  otp_expiry: string;

  @Column({
    type: DataType.STRING,
    allowNull: true,
  })
  last_login_time: string;

  @Column({
    type: DataType.TINYINT,
    allowNull: true,
  })
  google2fa_status: number;

  @Column({
    type: DataType.TEXT,
    allowNull: true,
  })
  google2fa_secret: string;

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

  @ForeignKey(() => Roles)
  @Column({
    type: DataType.INTEGER,
    allowNull: false,
  })
  role_id: number;

  @BelongsTo(() => Roles, {
    foreignKey: 'role_id',
    targetKey: 'id',
    as: 'roles',
  })
  roles: Roles;

  @HasMany(() => AdminPermissions, { as: 'permissions' })
  permissions: Array<AdminPermissions>;
}

export default Admin;
