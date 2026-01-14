import TrnxHistory from 'src/common/databases/mysql/entities/trnx_history.entity';
import { TRANSACTION_REPOSITORY, WALLETS_REPOSITORY } from 'src/constants';
import { Wallets } from '../../common/databases/mysql/entities/wallets.entity';

export const TransactionHistoryProviders = [
  {
    provide: TRANSACTION_REPOSITORY,
    useValue: TrnxHistory,
  },
  {
    provide: WALLETS_REPOSITORY,
    useValue: Wallets,
  },
];
