import { Sequelize } from 'sequelize';
import Admin from 'src/common/databases/mysql/entities/admin.entity';
import AdminActivityLog from 'src/common/databases/mysql/entities/admin_activity_logs.entity';
import AdminPermissions from 'src/common/databases/mysql/entities/admin_permissions.entity';
import {
  ADMIN_PERMISSIONS_REPOSITORY,
  ADMIN_REPOSITORY,
  ADMIN_ACTIVITY_LOGS_REPOSITORY,
  SEQUELIZE,
} from 'src/constants';

export const AdminProviders = [
  {
    provide: ADMIN_REPOSITORY,
    useValue: Admin,
  },
  {
    provide: ADMIN_ACTIVITY_LOGS_REPOSITORY,
    useValue: AdminActivityLog,
  },
  {
    provide: ADMIN_PERMISSIONS_REPOSITORY,
    useValue: AdminPermissions,
  },
];
