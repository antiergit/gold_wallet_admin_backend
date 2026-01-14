import Admin from 'src/common/databases/mysql/entities/admin.entity';
import AdminActivityLog from 'src/common/databases/mysql/entities/admin_activity_logs.entity';
import Pages from 'src/common/databases/mysql/entities/page.entity';
import {
  ADMIN_ACTIVITY_LOGS_REPOSITORY,
  ADMIN_REPOSITORY,
  SETTINGS_REPOSITORY,
} from 'src/constants';

export const BannerProviders = [
  {
    provide: SETTINGS_REPOSITORY,
    useValue: Pages,
  },
  {
    provide: ADMIN_REPOSITORY,
    useValue: Admin,
  },
  {
    provide: ADMIN_ACTIVITY_LOGS_REPOSITORY,
    useValue: AdminActivityLog,
  },
];
