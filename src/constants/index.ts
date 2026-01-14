import { DB_VIEWS } from './dbTables';
import { SWAGGER_OPERATION } from './swagger/operations.swagger';
import { SWAGGER_PROPERTIES } from './swagger/properties.swagger';
import { TRANSACTION_COUNT } from './enums';
import { ENVIRONMENT_MANAGER } from './environments.constant';

export let EM: any = ENVIRONMENT_MANAGER;

export const API_OPERATIONS = SWAGGER_OPERATION;
export const DB = DB_VIEWS;
export const SEQUELIZE = 'SEQUELIZE';
export const SEQUELIZE_OTC = 'SEQUELIZE_OTC';
export const DEVELOPMENT = 'dev';
export const STAGE = 'stage';
export const PRODUCTION = 'prod';

export const USERS_REPOSITORY = 'USERS_REPOSITORY';
export const WALLETS_REPOSITORY = 'WALLETS_REPOSITORY';
export const ADMIN_REPOSITORY = 'ADMIN_REPOSITORY';
export const ADMIN_ACTIVITY_LOGS_REPOSITORY = 'ADMIN_LOGS_REPOSITORY';
export const TRANSACTION_REPOSITORY = 'TRANSACTION_HISTORY';
export const REWARD_REQUESTS_REPOSITORY = 'REWARD_REQUESTS_REPOSITORY';
export const PUSH_NOTIFICATION_REPOSITORY = 'PUSH_NOTIFICATION_REPOSITORY';
export const NOTIFICATIONS_REPOSITORY = 'NOTIFICATIONS_REPOSITORY';
export const REWARD_REPOSITORY = 'REWARD_REPOSITORY';
export const ROLES_REPOSITORY = 'ROLES_REPOSITORY';
export const ROLE_PERMISSIONS_REPOSITORY = 'ROLE_PERMISSIONS_REPOSITORY';
export const REWARD_CRITERIA = 'REWARD_CRITERIA';
export const BANNERS = 'BANNERS';
export const BLOCKCHAIN_STATUS = 'BLOCKCHAIN_STATUS';
export const REWARD_TOTAL_EARNING_REPOSITORY =
  'REWARD_TOTAL_EARNING_REPOSITORY';
export const COIN_REPOSITORY = 'COIN_REPOSITORY';
export const COIN_MARKETS_REPOSITORY = 'COIN_MARKETS_REPOSITORY';
export const SETTINGS_REPOSITORY = 'SETTINGS_REPOSITORY';
export const FIAT_CURRENCY_REPOSITORY = 'FIAT_CURRENCY_REPOSITORY';
export const PERMISSIONS_REPOSITORY = 'PERMISSIONS_REPOSITORY';
// export const SEQUELIZE = 'SEQUELIZE';
export const API_PROPERTIES = SWAGGER_PROPERTIES;
export const ADMIN_PERMISSIONS_REPOSITORY = 'ADMIN_PERMISSIONS_REPOSITORY';
export const DEVICES_REPOSITORY = 'DEVICES_REPOSITORY';
export const STAKE_REPOSITORY = 'STAKE_REPOSITORY';
export const DEVICE_TOKEN_REPOSITORY = 'DEVICE_TOKEN_REPOSITORY';
export const OTC_CONTROLS_REPOSITORY = 'OTC_CONTROLS_REPOSITORY';
export const CONTACT_US_REPOSITORY = 'CONTACT_US_REPOSITORY';
export const BULK_TRANSFER_REPOSITORY = 'BULK_TRANSFER_REPOSITORY';
export const BULK_TRANSFER_ITEMS_REPOSITORY = 'BULK_TRANSFER_ITEMS_REPOSITORY';
// Kafka Topics
export const KAFKA_TOPICS = {
  TOKEN_ADDED: 'add_token',
  SENT_PUSH_NOTIFICATION: 'sent_push_notification',
  TOKEN_DELETED: 'token_deleted',
} as const;

// Kafka Event Types
export const KAFKA_EVENT_TYPES = {
  PUSH_NOTIFICATION: {
    SENT: 'push.notification.sent',
    READ: 'push.notification.read',
    DELETED: 'push.notification.deleted',
  },
  TOKEN: {
    ADDED: 'token.added',
    UPDATED: 'token.updated',
    DELETED: 'token.deleted',
  }
} as const;

export const REDIS_TABLE = {
  ACTIVE_COIN_LIST: 'active_coin_list',
  PRICE_SOURCE: 'price_source',
  SETTINGS: 'settings',
  FIAT_CURRENCY_LIST: 'fiat_currency_list',
  DEFAULT_WALLET_COINS: 'default_wallet_coins',
  REDIS_PRICE_SOURCE_COINS_ID: 'redis_price_source_coins_id',
  BLOCKCHAIN_NETWORK: 'blockchain_network',
  REDIS_TOKENS: 'redis_tokens',
};
export const COIN_FAMILY = {
  BNB : 1,
  ETH : 2,
  BTC : 3,
  POL : 4,
  SOL : 5,
  TRX : 6,
  ARB : 7,
  AVAX : 8,
  BASE : 9,
  CRO : 10,
  LTC : 11,
  CELO : 12,
}

export const DEFAULT_CMC_HEADERS = {
  'X-CMC_PRO_API_KEY': EM.CMC.API_KEY,
  Accept: 'application/json',
};
export const DEFAULT_COINZONE_HEADERS = {
  'api_key': EM.COINZONE.API_KEY,
  'Accept': 'application/json',
};

export const DEFAULT_APPSFLYER_HEADERS = {
  Accept: 'application/json',
  'Content-Type': 'application/json',
  Authorization: `Bearer ${EM.APPSFLYER.APPSFLYER_DEV_KEY}`,
};
export const TIME = {
  JWT: {
    FIVE_MINUTES: '5m',
    SEVEN_DAYS: '7d',
    THREE_SIXTY_FIVE_DAYS: '365d',
  },
  TOKEN: {
    TOKEN_EXPIRES: 15 * 60 * 1000,
  },
  OTP: {
    OTP_EXPIRES: 5 * 60 * 1000,
  },
};

export const STATUS = {
  TRUE: 'TRUE',
  FALSE: 'FALSE',
  ACTIVE: 'ACTIVE',
  IN_ACTIVE: 'IN_ACTIVE',

  CRITERIA_TITLE: {
    SELF_SWAP: 'self_swap',
    REFERRAL_SWAP: 'referral_swap',
  },

  TIME_PERIOD: {
    ONE_DAY: '1-day',
    YESTERDAY: 'yesterday',
    ONE_WEEK: '1-week',
    ONE_MONTH: '1-month',
    THREE_MONTHS: '3-months',
    SIX_MONTHS: '6-months',
    TWENTY_FOUR_HOURS: '24-hour',
    ONE_YEAR: '1-year',
    ALL: 'all',
  },
  TIME_PERIOD_NEW: {
    DAY: 'day',
    YESTERDAY: 'yesterday',
    WEEK: 'week',
    MONTH: 'month',
    THREE_MONTHS: '3months',
    SIX_MONTHS: '6months',
    YEAR: 'year',
    ALL: 'all',
  },
  TRANSACTION_COUNT: {
    ZERO: 'zero',
    ONE: 'one',
    FIVE: 'five',
    TEN: 'ten',
    TEN_PLUS: 'tenPlus',
  },
  TRANSACTION_TYPE: {
    BUY: 'buy',
    SELL: 'sell',
    APPROVE: 'approve',
    DEPOSIT: 'deposit',
    WITHDRAW: 'withdraw',
    SWAP: 'swap',
    SMART_CONTRACT_INTERACTION: 'smartcontractinteraction',
    CROSS_SWAP: 'cross_swap',
    CROSS_CHAIN_SWAP: 'cross_chain',
    ON_SWAP: 'on_swap',
    DAPP: 'dapp',
    INTERNAL_WITHDRAW: 'internalwithdraw',
    EXTERNAL_WITHDRAW: 'externalwithdraw',
    CROSS_CHAIN: 'cross_chain',
    TOTAL_BALANCE: 'total_balance',
  },
  TRANSACTION_STATUS: {
    COMPLETED: 'completed',
    PENDING: 'pending',
    FAILED: 'failed',
    PROCESSING: 'processing',
  },
  BLOCKCHAIN_STATUS: {
    PENDING: 'pending',
    FAILED: 'failed',
    CONFIRMED: 'confirmed',
    PROCESSING: 'processing',
  },
  NETWORK: {
    NONE: 'none',
    AVAX: 'avax',
    BNB: 'bnb',
    TRON: 'tron',
    BITCOIN: 'btc',
    // POLKADOT: 'dot',
    ETHEREUM: 'eth',
    LITECOIN: 'ltc',
    POLYGON: 'pol',
    SOLANA: 'sol',
    // RIPPLE: 'xrp',
    BASE: 'base',
    ARBITRUM: 'arb',
    // SUI: 'sui',
    CRO: 'cro',
    // MNT: 'mnt',
    // KASPA: 'kaspa',
    // DOGE: 'doge',
  },
  NFT_TYPE: {
    ERC721: 'erc721',
    ERC1155: 'erc1155',
    // BEP20: 'bep20',
    BEP1155: 'bep1155',
    // ERC20: 'erc20',
    // TRC20: 'trc20',
    // SPL20: 'SPL20',
    // SPL: 'spl',
    // ALL: 'all',
  },
  TOKEN_STANDARD: {
    NONE: 'null',
    ERC20: 'erc20',
    ERC721: 'erc721',
    ERC1155: 'erc1155',
    BEP20: 'bep20',
    BEP721: 'erc721',
    BEP1155: 'bep1155',
    TRC10: 'trc10',
    TRC20: 'trc20',
    SPL20: 'spl20',
  },
  PRICE_SOURCES: {
    NONE: 'none',
    CMC: 'cmc',
    COIN_ZONE: 'coin_zone',
  },
  BLOCK_CHAIN_STATUS: {
    CONFIRMED: 'confirmed',
    FAILED: 'failed',
    PENDING: 'pending',
  },
  REWARD_STATUS: {
    IDLE: 0,
    APPROVED: 1,
    PENDING: 2,
    REJECTED: 3,
  },
  TOKEN_STATUS: {
    ACTIVE: 'active',
    INACTIVE: 'inactive',
    DELETED: 'deleted',
  },
  TOKEN_MANGED_BY: {
    ADMIN: 'admin',
    USERS: 'users',
  },
  BOOLEAN: {
    TRUE: '1',
    FALSE: '0',
  },
  COMMON_STATUS: {
    TRUE: 1,
    FALSE: 0,
  },
  STAKE_STATUS: {
    ACTIVE: 'active',
    COMPLETED: 'completed',
    CANCELLED: 'cancelled',
  },
  NOTIFICATION_TYPE: {
    ADMIN: 'admin_push',
    USER: 'user_push',
  },
};

export const SWAGGER_MESSAGES = {
  USER_ID: 'The userId must be a string value.',
  BANNER_ID: 'The bannerId must be a int value.',
  ACTION: 'The Action must be a int value.',
  USER_ID_ARRAY: 'The userId must be array value.',
  ADDRESS: 'The address must be a string value.',
  LINK: 'Link must be a valid URL.',
  MESSAGE: 'The message must be a string value.',
  TITLE: 'The title must be a string value.',
  NETWORKS: 'Select valid network(s) for transactions.',
  HEALTH_STATUS: 'Select valid health status for blockchain list.',
  TO_DATE: 'The toDate must be a string value.',
  FROM_DATE: 'The fromDate must be a string value.',
  ORDER_TYPE: 'Type must be either ASC or DESC.',
  ORDER_OPTION: 'Type must be either TRUE or FALSE.',
  TRANSACTION_COUNT:
    'Transaction count must be one of the following: zero, one, five, ten, tenPlus',
  TRANSACTION: 'Specify the transaction category.',
  WITHDRAW_TYPE:
    'Withdraw type must be either "internalwithdraw" or "externalwithdraw".',
  REWARD_STATUS: 'Status must be either approved or rejected.',
  REWARD_REQUEST_TYPE: 'Request type must be either ALL or SELECT.',
  DATE_TIME: 'The dateTime must be a string value.',
  STATUS: 'Status must be either "active" or "inactive.',

  EMPTY: {
    TITLE: 'Title is required.',
    LINK: 'Link is required.',
    IMAGE: 'Image is required.',
    TYPE: 'Type is required.',
  },
};
export const MESSAGES = {
  SETTINGS: {
    MAINTENANCE_MODE_UPDATED: 'Maintenance mode updated successfully',
    MAINTENANCE_MODE_FETCHED: 'Maintenance mode fetched successfully',
  },
  ROLE: {
    ADDED_ROLE: 'Role has been successfully added.',
    ROLE_FETCHED: 'Role has been fetched successfully',
    ROLE_DELETED: 'Role has been deleted successfully',
    ROLE_UPDATED: 'Role has been updated successfully',
    ROLE_NOT_EXISTS: 'Role Not Exist',
    INVALID_PERMISSIONS: 'Invalid Permission IDs',
    USER_ACCESS: 'User Access fetched successfully',
    USER_ACCESS_UPDATE: 'User Access Updated successfully',
    DELETE_SUB_ADMIN: 'Sub Admin Deleted successfully',
    SUB_ADMIN_ADDED: 'Sub Admin has been created successfully.',
    ACTIVITY_LOGS: 'Activity logs fetched successfully',
  },
  ADMIN: {
    REFRESH_TOKEN: 'Refresh token successfully',
    LOGGED_IN: 'You have been logged in successfully.',
    LOGGED_OUT: 'You have been logged out successfully.',
    OTP_SENT_SUCCESSFULLY: 'Otp has sent to your email successfully',
    OTP_VERIFIED_SUCCESSFULLY: 'Otp has been verified successfully',
    PASSWORD_RESET_SUCCESSFULLY: 'Password has been reset successfully',
    GET_GOOGLE_AUTH_SUCCESSFULLY: 'Get google authentication successfully',
    ADMIN_NOT_EXITS: 'Admin Not Exists',
    VERIFY_2FA_SUCCESSFULLY: '2FA verification successful.',
    INVALID_TOKEN: 'Invalid token, please try again.',
  },
  TRANSACTION: {
    TRANSACTIONS_FETCHED: 'Transaction fetched successfully',
  },
  REWARD_REQUESTS: {
    REWARD_REQUESTS_FETCHED: 'Reward requests fetched successfully',
    REWARD_REQUESTS_UPDATED: 'Reward requests updated successfully',
  },
  PUSH_NOTIFICATION: {
    NOTIFICATION_FETCHED: 'Push notification fetched successfully',
    USERS_FETCHED: 'Users fetched successfully',
    NOTIFICATION_HISTORY: 'Notification history fetched successfully',
    NOTIFICATION_UPDATED: 'Push notification updated successfully',
    NOTIFICATION_CREATED: 'Push notification created successfully',
  },
  REWARD_CRITERIA: {
    REWARD_CRITERIA_FETCHED: 'Reward criteria fetched successfully',
    REWARD_CRITERIA_DELETE: 'Reward criteria deleted successfully',
    REWARD_CRITERIA_UPDATED: 'Reward criteria updated successfully',
  },
  BANNERS: {
    BANNERS_FETCHED: 'Banner fetched successfully',
    BANNERS_DELETE: 'Banner deleted successfully',
    BANNERS_UPDATED: 'Banner updated successfully',
    BANNER_CREATED: 'Banner created successfully',
  },
  DASHBOARD: {
    TRANSACTION_VOLUME: 'Transaction volume fetched successfully',
    WALLETS_TOTAL_BALANCE: 'Wallets total balance fetched successfully',
    TRANSACTION_DATA: 'Transaction data fetched successfully',
    INSTALL_UNINSTALL: 'Install and Uninstall fetched successful',
    REFERRAL_REFEREE: 'Total Referral and referee fetched successfully',
    LATEST_USER_INFO: 'Latest User Information has been fetched successfully',
  },
  PAGES: {
    PAGES_FETCHED: 'Pages fetched successfully',
    PAGES_UPDATED: 'Pages updated successfully',
  },
  NFT: {
    NFT_LIST_FETCHED: 'NFT List fetched successfully',
  },
  ERROR: {
    ACCESS_DENIED: 'ACCESS_DENIED.',
    EMAIL_NOT_EXISTS: 'Email Not Exists, Kindly check again.',
    EMAIL_ALREADY_EXISTS: 'Email Already Exists.',
    INVALID_CREDENTIALS_PROVIDED: 'Invalid credentials provided.',
    PASSWORD_NOT_MATCHED: 'Password Not-Matched kindly check',
    OLD_NEW_PASSWORD_CHECK: 'Old password should not be same as new password',
    OTP_NOT_MATCHED: 'Otp Not-Matched kindly check',
    TOKEN_NOT_MATCHED: 'Token Not-Matched',
    OTP_EXPIRED: 'Otp has been expired, Send again',
    CMC_ERROR: 'CMC:: Fetching error',
    COINZONE_ERROR: 'COINZONE:: Fetching error',
    ADMIN_NOT_FOUND: 'Admin not found',
    QUOTES_FAILED: 'Error Fetching the quotes',
    MAINTENANCE_MODE_NOT_FOUND: 'Maintenance mode not found',
  },
  USER: {
    GET_RECORD: 'RECORD FETCHED SUCCESSFULLY',
    USER_LIST_FETCHED: 'USER LIST FETCHED SUCCESSFULLY',
    USER_DETAIL_FETCHED: 'USER LIST DETAIL FETCHED SUCCESSFULLY',
    TRANSACTION_FETCHED: 'TRANSACTION HISTORY FETCHED SUCCESSFULLY',
    REWARD_FETCHED: 'REWARD DETAIL FETCHED SUCCESSFULLY',
    USERS_REFERRALS_FETCHED: 'USERS REFERRALS FETCHED SUCCESSFULLY',
    USERS_REWARD_FETCHED: 'USERS REWARD FETCHED SUCCESSFULLY ',
    UNIQUE_USERS_FETCHED: 'UNIQUE USERS FETCHED FETCHED SUCCESSFULLY',
  },
  COINS: {
    GET_NETWORKS: 'NETWORK_FETCHED_SUCCESSFULLY',
    USER_FETCHED: 'USER_FETCHED_SUCCESSFULLY',
  },
  REWARD_HISTORY: {
    REWARD_INSIGHTS: 'REWARD INSIGHT FETCHED SUCCESSFULLY',
    REWARD_HISTORY: 'REWARD HISTORY FETCHED SUCCESSFULLY',
    REWARD_REQUEST: 'REWARD REQUESTS FETCHED SUCCESSFULLY',
  },
  TOKENS: {
    TOKEN_LISTING: 'TOKEN LIST FETCHED SUCCESSFULLY',
    DELETE_TOKEN: 'TOKEN HAS BEEN DELETED SUCCESSFULLY',
    ADD_NEW_TOKEN: 'TOKEN HAS BEEN ADDED SUCCESSFULLY',
    ALL_CHAINS: 'ALL CHAINS FETCHED SUCCESSFULLY',
    TOKEN_DUPLICATE: 'TOKEN ALREADY EXISTS',
    INVALID_TOKEN: 'Invalid Contract Address',
    IMAGE_UPLOAD: 'IMAGE UPLOAD SUCCESSFULLY',
    TOKEN_DETAIL: 'TOKEN DETAIL FETCHED SUCCESSFULLY',
  },
  STAKE: {
    STAKE_LIST_FETCHED: 'Stake list fetched successfully',
    STAKE_STATUS_UPDATED: 'Stake status updated successfully',
  },
  CONTACT_US: {
    CONTACT_US_LIST_FETCHED: 'Contact us list fetched successfully',
  },
};

export const EMAIL_CONTENT = {
  SUB_ADMIN:{
  ACCOUNT_CREATED_SUBJECT: 'Gold Pay Sub Admin Account',
  ACCOUNT_CREATED_HTML: (password: string, email: string) => {
    return `<p>Your Gold Pay Wallet sub admin account is created successfully.</p>
     <p>Your email is: <strong>${email}</strong></p>
    <p>Your password is: <strong>${password}</strong></p>
    <p>Please login to your account to change your password.</p>
    <p>Login URL: <a href="${EM.ADMIN_FRONTEND_URL}/login">${EM.ADMIN_FRONTEND_URL}/login</a></p>`;
  },
}
}