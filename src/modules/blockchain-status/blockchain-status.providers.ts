import BlockchainNetworks from 'src/common/databases/mysql/entities/blockchain_networks.entity';
import CoinsMarkets from 'src/common/databases/mysql/entities/coins_markets.entity';
import TrnxHistory from 'src/common/databases/mysql/entities/trnx_history.entity';
import Wallets from 'src/common/databases/mysql/entities/wallets.entity';
import {
  BLOCKCHAIN_STATUS,
  COIN_MARKETS_REPOSITORY,
  TRANSACTION_REPOSITORY,
  WALLETS_REPOSITORY,
} from 'src/constants';

export const BlockchainStatusProviders = [
  {
    provide: BLOCKCHAIN_STATUS,
    useValue: BlockchainNetworks,
  },
  {
    provide: WALLETS_REPOSITORY,
    useValue: Wallets,
  },
  {
    provide: TRANSACTION_REPOSITORY,
    useValue: TrnxHistory,
  },
  {
    provide: COIN_MARKETS_REPOSITORY,
    useValue: CoinsMarkets,
  },
];
