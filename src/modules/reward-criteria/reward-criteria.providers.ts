import RewardSettings from 'src/common/databases/mysql/entities/reward_settings.entity';
import { REWARD_CRITERIA } from 'src/constants';

export const RewardCriteriaProviders = [
  {
    provide: REWARD_CRITERIA,
    useValue: RewardSettings,
  },
];
