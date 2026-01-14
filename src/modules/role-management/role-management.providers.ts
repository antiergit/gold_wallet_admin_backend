import { Sequelize } from 'sequelize';
import Admin from 'src/common/databases/mysql/entities/admin.entity';
import AdminActivityLog from 'src/common/databases/mysql/entities/admin_activity_logs.entity';
import AdminPermissions from 'src/common/databases/mysql/entities/admin_permissions.entity';
import Permissions from 'src/common/databases/mysql/entities/permissions.entity';
import Roles from 'src/common/databases/mysql/entities/roles.entity';
import {
  ADMIN_ACTIVITY_LOGS_REPOSITORY,
  ADMIN_PERMISSIONS_REPOSITORY,
  ADMIN_REPOSITORY,
  PERMISSIONS_REPOSITORY,
  ROLES_REPOSITORY,
  SEQUELIZE,
} from 'src/constants';

export const RoleManagementProviders = [
  {
    provide: ROLES_REPOSITORY,
    useValue: Roles,
  },
  {
    provide: PERMISSIONS_REPOSITORY,
    useValue: Permissions,
  },
  {
    provide: SEQUELIZE,
    useValue: Sequelize,
  },
  {
    provide: ADMIN_REPOSITORY,
    useValue: Admin,
  },
  {
    provide: ADMIN_PERMISSIONS_REPOSITORY,
    useValue: AdminPermissions,
  },
  {
    provide: ADMIN_ACTIVITY_LOGS_REPOSITORY,
    useValue: AdminActivityLog,
  },
];
