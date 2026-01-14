import Messages from 'src/common/databases/mysql/entities/messages.entity';
import Users from 'src/common/databases/mysql/entities/users.entity';
import Wallets from 'src/common/databases/mysql/entities/wallets.entity';
import { PUSH_NOTIFICATION_REPOSITORY, USERS_REPOSITORY, WALLETS_REPOSITORY, DEVICE_TOKEN_REPOSITORY, NOTIFICATIONS_REPOSITORY, COIN_MARKETS_REPOSITORY } from 'src/constants';
import DeviceToken from 'src/common/databases/mysql/entities/device_tokens.entity';
import Notifications from 'src/common/databases/mysql/entities/notifications.entity';
import CoinsMarkets from 'src/common/databases/mysql/entities/coins_markets.entity';

export const PushNotificationProviders = [
  {
    provide: USERS_REPOSITORY,
    useValue: Users,
  },
  {
    provide: WALLETS_REPOSITORY,
    useValue: Wallets,
  },
  {
    provide: PUSH_NOTIFICATION_REPOSITORY,
    useValue: Messages,
  },
  {
    provide: NOTIFICATIONS_REPOSITORY,
    useValue: Notifications,
  },
  {
    provide: DEVICE_TOKEN_REPOSITORY,
    useValue: DeviceToken,
  },
  {
    provide: COIN_MARKETS_REPOSITORY,
    useValue: CoinsMarkets,
  },
];
