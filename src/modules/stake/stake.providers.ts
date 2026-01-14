import { COIN_REPOSITORY, STAKE_REPOSITORY, USERS_REPOSITORY, WALLETS_REPOSITORY } from "src/constants";

import Stake from "src/common/databases/mysql/entities/stake.entity";
import { Users } from "src/common/databases/mysql/entities/users.entity";
import { Wallets } from "src/common/databases/mysql/entities/wallets.entity";
import { Coins } from "src/common/databases/mysql/entities/coins.entity";

export const stakeProvider = [
    {
        provide: STAKE_REPOSITORY,
        useValue: Stake,
      },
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
    }
  ];