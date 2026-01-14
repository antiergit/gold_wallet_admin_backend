import Devices from 'src/common/databases/mysql/entities/devices.entity';
import RewardHistory from 'src/common/databases/mysql/entities/reward_history.entity';
import TrnxHistory from 'src/common/databases/mysql/entities/trnx_history.entity';
import Users from 'src/common/databases/mysql/entities/users.entity';
import Wallets from 'src/common/databases/mysql/entities/wallets.entity';
import {
  DEVICES_REPOSITORY,
  REWARD_REPOSITORY,
  SEQUELIZE,
  TRANSACTION_REPOSITORY,
  USERS_REPOSITORY,
  WALLETS_REPOSITORY,
} from 'src/constants';

export const DashboardProviders = [
  {
    provide: TRANSACTION_REPOSITORY,
    useValue: TrnxHistory,
  },
  {
    provide: REWARD_REPOSITORY,
    useValue: RewardHistory,
  },
  {
    provide: USERS_REPOSITORY,
    useValue: Users,
  },
  {
    provide: DEVICES_REPOSITORY,
    useValue: Devices,
  },
  {
    provide: WALLETS_REPOSITORY,
    useValue: Wallets,
  },
];
