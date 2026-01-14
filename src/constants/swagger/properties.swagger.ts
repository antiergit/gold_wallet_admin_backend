import {
  HEALTH_STATUS,
  NETWORKS,
  TIME_PERIOD,
  TRANSACTION_COUNT,
  TRANSACTION_TYPE,
  WITHDARAW_TYPE_ENUM,
} from 'src/constants/enums';

export const SWAGGER_PROPERTIES = {
  LIST: {
    PAGE: {
      name: 'page',
      description: 'Default page = 1, Enter more than that to retrieve data.',
      example: 1,
      default: 1,
      required: true,
    },
    LIMIT: {
      name: 'limit',
      description: 'Default page = 10, Enter more than that to retrieve data.',
      example: 10,
      default: 10,
      required: true,
    },
  },

  USERS: {
    USER_ID: {
      name: 'userId',
      description: 'The unique ID of the user.',
      example: '50051',
      required: true,
    },
    ADDRESS: {
      name: 'address',
      description: 'Enter the wallet address of the user.',
      example: '0xa38b2ef1a4247fd7ba29830d33dd11a5ddeac285',
      required: false,
    },
    SEARCH: {
      name: 'search',
      description: 'Enter search.',
      example: '',
      required: false,
    },
    TITLE: {
      name: 'title',
      description: 'Enter title.',
      example: 'Demo',
      required: false,
    },
    MESSAGE: {
      name: 'message',
      description: 'Enter message.',
      example: 'Demo msg',
      required: false,
    },
    ORDER: {
      name: 'order',
      description:
        'Specify the order of the data, either ascending or descending.',
      example: 'DESC',
      required: false,
      enum: ['ASC', 'DESC'],
    },
    TIMEPERIOD: {
      name: 'timePeriod',
      description: 'Select a time period.',
      example: 'weekly',
      required: false,
      enum: TIME_PERIOD,
    },
    TRANSACTION_TYPE: {
      name: 'transactionType',
      description: 'Specify the type of transaction.',
      example: 'sendRecive',
      required: false,
      enum: ['sendRecieve', 'onChainSwap', 'crossChainSwap', 'buySell'],
    },
    ASSET: {
      name: 'asset',
      description: 'Specify the asset involved in the transaction.',
      example: 'USDT',
      required: false,
    },
    TRANSACTION: {
      name: 'transaction',
      description: 'Specify the transaction categories.',
      example: ['deposit', 'withdraw'],
      required: false,
      enum: TRANSACTION_TYPE,
      isArray: true,
    },
    WITHDRAW_TYPE: {
      name: 'withdrawType',
      description: 'Specify the withdrawal types.',
      example: ['internalwithdraw', 'externalwithdraw'],
      required: false,
      enum: WITHDARAW_TYPE_ENUM,
      isArray: true,
    },
    TRANSACTION_COUNT: {
      name: 'transactionCount',
      description: 'Filter users by transaction count.',
      example: 'zero',
      required: false,
      enum: TRANSACTION_COUNT,
    },
    DATE_ORDER: {
      name: 'dateOrder',
      description: 'Specify the dateOrder as boolean.',
      example: 'FALSE',
      required: false,
      enum: ['TRUE', 'FALSE'],
    },
    FROM_DATE: {
      name: 'fromDate',
      description:
        'Enter the start date to specify from when user data should be fetched.',
      example: '2024-10-01',
      required: false,
    },
    TO_DATE: {
      name: 'toDate',
      description:
        'Enter the end date to specify until when user data should be fetched.',
      example: '2024-10-23',
      required: false,
    },
    NETWORK: {
      name: 'network',
      description:
        'Select one or more networks to filter transactions. Use a single value or an array.',
      example: [1,2,3,4],
      required: false,
      enum: NETWORKS,
      isArray: true,
    },
    HEALTH_STATUS: {
      name: 'healthStatus',
      description:
        'Select one or more health status to filter blockchain. Use a single value or an array.',
      example: ['available', 'maintenance', 'down', 'degraded'],
      required: false,
      enum: HEALTH_STATUS,
      isArray: true,
    },
    REWARD_DETAIL: {
      name: 'transaction',
      description: 'Specify the transaction category.',
      example: 'referral',
      required: false,
      enum: ['referral', 'self'],
    },
    DATE_TIME: {
      name: 'dateTime',
      description:
        'Enter the end date to specify until when user data should be fetched.',
      example: '2024-12-30 23:59:59',
      required: false,
    },
    REQUEST_TYPE: {
      name: 'requestType',
      description: 'The type of request. Must be either "ALL" or "SELECT".',
      example: 'SELECT',
      required: true,
      enum: ['ALL', 'SELECT'],
    },
    REWARD_STATUS: {
      name: 'status',
      description:
        'The status of the reward request. Must be either "approved" or "rejected".',
      example: 'approved',
      required: true,
      enum: ['approved', 'rejected'],
    },
    REWARD_REQUEST_IDS: {
      name: 'rewardRequestIds',
      description:
        'An array of reward request IDs. Each ID should be a string.',
      example: ['1', '2'],
      required: true,
      isArray: true,
      type: String,
    },
    USER_IDS: {
      name: 'userIds',
      description: 'An array of user IDs. Each ID should be a string.',
      example: ['1', '2'],
      required: true,
      isArray: true,
      type: String,
    },
    OLD_PASSWORD: {
      name: 'oldPassword',
      description: 'enter the password of the admin to login',
      required: true,
      example: 'Demo@123',
    },
    PASSWORD: {
      name: 'password',
      description: 'enter the password of the admin to login',
      required: true,
      example: 'gold_pay_subadmin@@601',
    },
    NEW_PASSWORD: {
      name: 'newPassword',
      description: 'enter the password of the admin to login',
      required: true,
      example: 'Demo@123',
    },
    CONFIRM_PASSWORD: {
      name: 'confirmPassword',
      description: 'enter the confirm password of the admin to login',
      required: true,
      example: 'Demo@123',
    },
    LINK: {
      name: 'link',
      description: 'Enter the link associated with the admin account.',
      required: true,
      example: 'https://example.com/profile',
    },
    IMAGE: {
      name: 'image',
      description: 'Provide the URL of the admin profile image.',
      required: true,
      example: 'https://example.com/image.jpg',
    },
    TYPE: {
      name: 'type',
      description: 'Specify the type of admin account.',
      required: true,
      example: 'SuperAdmin',
    },
  },
};
