export enum NETWORKS {
  AVAX = 'avax',
  BNB = 'bnb',
  TRON = 'tron',
  BITCOIN = 'btc',
  POLKADOT = 'dot',
  ETHEREUM = 'eth',
  LITECOIN = 'ltc',
  POLYGON = 'pol',
  SOLANA = 'sol',
  RIPPLE = 'xrp',
  BASE = 'base',
  ARBITRUM = 'arb',
  SUI = 'sui',
  MANTLE = 'mnt',
  KASPA = 'kaspa',
  DOGE = 'doge',
  CRONOS = 'cro',
}

export enum HEALTH_STATUS {
  AVAILABLE = 'available',
  DOWN = 'down'
}

export enum TRANSACTION_COUNT {
  ZERO = 'zero',
  ONE = 'one',
  FIVE = 'five',
  TEN = 'ten',
  TEN_PLUS = 'tenPlus',
}

export enum TRANSACTION_TYPE {
  BUY = 'buy',
  SELL = 'sell',
  APPROVE = 'approve',
  DEPOSIT = 'deposit',
  WITHDRAW = 'withdraw',
  EXTERNAL_WITHDRAW = 'externalwithdraw',
  INTERNAL_WITHDRAW = 'internalwithdraw',
  SWAP = 'swap',
  SMART_CONTRACT_INTERACTION = 'smartcontractinteraction',
}

export enum WITHDARAW_TYPE_ENUM {
  INTERNAL = 'internalwithdraw',
  EXTERNAL = 'externalwithdraw',
}

export enum TIME_PERIOD {
  ONE_WEEK = '1-week',
  ONE_MONTH = '1-month',
  THREE_MONTHS = '3-months',
  SIX_MONTHS = '6-months',
  TWENTY_FOUR_HOURS = '24-hour',
  ONE_YEAR = '1-year',
  ALL = 'all',
}

export enum TIME_PERIOD_NEW {
  DAY = 'day',
  YESTERDAY = 'yesterday',
  WEEK = 'week',
  MONTH = 'month',
  THREE_MONTHS = '3months',
  SIX_MONTHS = '6months',
  YEAR = 'year',
  ALL = 'all',
}

export enum ORDER_TYPE {
  ASC = 'ASC',
  DESC = 'DESC',
}

export enum ORDER_OPTION {
  TRUE = 'TRUE',
  FALSE = 'FALSE',
}

export enum COIN_NETWORKS {
  ETH = 2,
  BNB = 1,
  BTC = 3,
  POL = 4,
  SOL = 5,
  TRX = 6,
  ARB = 7,
  AVAX = 8,
  BASE = 9,
  CRO = 10,
  LTC = 11,
  CELO = 12,
}

export enum BLOCKCHAIN_NETWORKS_STATUS {
  AVAILABLE = 'available',
  DOWN = 'down'
}

export enum ADMIN_ROLES {
  ADMIN = 'admin',
  SUB_ADMIN = 'sub_admin',
}