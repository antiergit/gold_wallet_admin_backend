import TrnxHistory from 'src/common/databases/mysql/entities/trnx_history.entity';
import Wallets from 'src/common/databases/mysql/entities/wallets.entity';
import { TRANSACTION_REPOSITORY, WALLETS_REPOSITORY } from 'src/constants';

export const NftListProviders = [
  {
    provide: TRANSACTION_REPOSITORY,
    useValue: TrnxHistory,
  },
  {
    provide: WALLETS_REPOSITORY,
    useValue: Wallets,
  },
];
