import Coins from '../../common/databases/mysql/entities/coins.entity';
import { Users } from '../../common/databases/mysql/entities/users.entity';
import { Wallets } from '../../common/databases/mysql/entities/wallets.entity';
import TrnxHistory from 'src/common/databases/mysql/entities/trnx_history.entity';
import {
  COIN_REPOSITORY,
  USERS_REPOSITORY,
  WALLETS_REPOSITORY,
  TRANSACTION_REPOSITORY,
  REWARD_REPOSITORY,
  REWARD_TOTAL_EARNING_REPOSITORY,
  DEVICES_REPOSITORY,
} from '../../constants';
import RewardHistory from 'src/common/databases/mysql/entities/reward_history.entity';
import RewardEarningsHistory from 'src/common/databases/mysql/entities/reward_earnings_history.entity';
import Devices from 'src/common/databases/mysql/entities/devices.entity';

export const usersProvider = [
  {
    provide: USERS_REPOSITORY,
    useValue: Users,
  },
  {
    provide: WALLETS_REPOSITORY,
    useValue: Wallets,
  },
  {
    provide: COIN_REPOSITORY,
    useValue: Coins,
  },
  {
    provide: TRANSACTION_REPOSITORY,
    useValue: TrnxHistory,
  },
  {
    provide: REWARD_REPOSITORY,
    useValue: RewardHistory,
  },
  {
    provide: REWARD_TOTAL_EARNING_REPOSITORY,
    useValue: RewardEarningsHistory,
  },
  {
    provide: DEVICES_REPOSITORY,
    useValue: Devices,
  },
];
