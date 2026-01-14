import RewardHistory from 'src/common/databases/mysql/entities/reward_history.entity';
import Users from 'src/common/databases/mysql/entities/users.entity';
import { REWARD_REPOSITORY, USERS_REPOSITORY } from 'src/constants';

export const RewardHistoryProviders = [
  {
    provide: REWARD_REPOSITORY,
    useValue: RewardHistory,
  },
  {
    provide: USERS_REPOSITORY,
    useValue: Users,
  },
];
