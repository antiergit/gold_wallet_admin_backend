import Coins from 'src/common/databases/mysql/entities/coins.entity';
import CoinsMarkets from 'src/common/databases/mysql/entities/coins_markets.entity';
import FiatCurrency from 'src/common/databases/mysql/entities/fiat_currency.entity';
import Settings from 'src/common/databases/mysql/entities/settings.entity';
import {
  COIN_MARKETS_REPOSITORY,
  COIN_REPOSITORY,
  FIAT_CURRENCY_REPOSITORY,
  SETTINGS_REPOSITORY,
} from 'src/constants';

export const TokenListingProviders = [
  {
    provide: COIN_REPOSITORY,
    useValue: Coins,
  },
  {
    provide: SETTINGS_REPOSITORY,
    useValue: Settings,
  },
  {
    provide: FIAT_CURRENCY_REPOSITORY,
    useValue: FiatCurrency,
  },
  {
    provide: COIN_MARKETS_REPOSITORY,
    useValue: CoinsMarkets,
  },
];
