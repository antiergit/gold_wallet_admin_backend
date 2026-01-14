export const SWAGGER_OPERATION = {
  ADMIN_AUTH: {
    ADMIN_LOGIN: {
      summary: 'Admin Login',
      description:
        'Allows an admin to log into the system using their credentials (email and password). This operation returns an authentication token upon successful login, which is required for accessing protected routes and performing administrative actions.',
    },
    FORGOT_PASSWORD: {
      summary: 'Forgot Password Request',
      description:
        'Allows an admin to initiate the password reset process by providing their registered email address. A reset link will be sent to the provided email for the admin to reset their password.',
    },
    VERIFY_OTP: {
      summary: 'Verify Otp',
      description:
        'Verify the otp and then create the new password so that admin can perform various tasks again.',
    },
    CHANGE_FORGOT_PASSWORD: {
      summary: 'Change Forgot Password',
      description:
        'Change the Password by entering the new Password so that admin can perform various tasks again.',
    },
  },

  TRANSACTIONS: {
    GET_ALL_TRANSACTIONS: {
      summary: 'Get All Transaction',
      description: 'Get all transactions as per the filters',
    },
    DOWNLOAD_CSV: {
      summary: 'Download the Csv',
      description: 'Download the Csv file for the transactions',
    },
  },

  USERS: {
    NETWORK_TIMEPERIOD: {
      description:
        'Network example = eth,sol,avax,tron,dot,bnb,ltc,pol,xrp,base,arb,  TimePeriod example = 1month,3months,6months,1year,all',
    },
    USER_DETAIL: {
      summary: 'Fetch user wallet details',
      description:
        'Network example = eth,sol,avax,tron,dot,bnb,ltc,pol,xrp,base,arb,  TimePeriod example = 1month,3months,6months,1year,all',
    },
    REWARD_DETAIL: {
      summary: 'Fetch reward detail',
    },
    ASSETS_LIST: {
      summary: 'Fetch all app assets',
    },
    USER_REWARD_COUNTS: {
      summary: 'Fetch users reward counts',
    },
    REFERRAL_LIST: {
      summary: 'Fetch referral users list',
    },
    TRANSACTION_LIST: {
      summary: 'Fetch transaction history list',
    },
    NETWORK_LIST: {
      summary: 'Fetch app network list',
    },
    USER_LIST: {
      summary: 'Fetch user wallets list',
      description:
        'Networks = eth,sol,avax,tron,dot,bnb,ltc,pol,xrp,base,arb, TimePeriod = 1month,3months,6months,1year,all, transactionCount = zero,one,five,ten,tenPlus',
    },
    DOWNLOAD_CSV: {
      summary: 'Download the Csv',
      description: 'Download the Csv file for the transactions',
    },
  },
  NFT: {
    GET_ALL_NFT_LIST: {
      summary: 'Get All NFT list',
      description: 'Get all nft list as per the filters',
    },
    DOWNLOAD_CSV: {
      summary: 'Download the Csv',
      description: 'Download the Csv file for the transactions',
    },
  },
  REWARDS: {
    GET_REWARD_INSIGHTS: {
      summary: 'Retrieve insights into the reward history',
      description:
        'Provides detailed insights and analysis of the reward history',
    },
    GET_REWARD_HISTORY: {
      summary: 'Retrieve the reward history',
      description: 'Fetches a detailed record of the reward history',
    },
    REWARD_REQUESTS: {
      summary: 'Retrieve the reward requests',
      description: 'Fetches a detailed record of the reward requests',
    },
    REWARD_CRITERIA: {
      summary: 'Retrieve reward criteria',
      description: 'Fetches the criteria and conditions for rewards',
    },
    DELETE_REWARD_CRITERIA: {
      summary: 'Delete a reward',
      description: 'Removes a specific reward from the system',
    },
    EDIT_REWARD_CRITERIA: {
      summary: 'Edit a reward',
      description: 'Modifies the details of an existing reward',
    },
    CREATE_REWARD_CRITERIA: {
      summary: 'Create a new reward',
      description: 'Adds a new reward to the system with specified details',
    },
    REWARD_REQUESTS_APPROVE_REJECT: {
      summary: 'Approve or reject a reward request',
      description:
        'Handles the approval or rejection of a reward request in the system with specified details',
    },
  },
  PUSH_NOTIFICATION: {
    NOTIFICATION_LIST: {
      summary: 'Retrieve Notification List',
      description: 'Fetches a detailed list of notifications.',
    },
    USERS_LIST: {
      summary: 'Retrieve Users List',
      description: 'Fetches a detailed list of users.',
    },
    DOWNLOAD_CSV: {
      summary: 'Download CSV File',
      description: 'Download a CSV file containing users records.',
    },
    CREATE_NOTIFICATION: {
      summary: 'Create New Notification',
      description: 'Adds a new notification with the specified details.',
    },
    NOTIFICATIONS_HISTORY: {
      summary: 'Retrieve Notification History',
      description: 'Fetches a detailed history of sent notifications.',
    },
  },
  BANNERS: {
    BANNERS_LIST: {
      summary: 'Retrieve banners list',
      description: 'Fetches the banners list',
    },
    DELETE_BANNER: {
      summary: 'Delete a banner',
      description: 'Removes a specific banner from the system',
    },
    EDIT_BANNER: {
      summary: 'Edit a banner',
      description: 'Modifies the details of an existing banner',
    },
    CREATE_BANNER: {
      summary: 'Create a new banner',
      description: 'Adds a new banner to the system with specified details',
    },
  },
  DASHBOARD: {
    TRANSACTION_VOLUME: {
      summary: 'Retrieve Transaction volume counts',
      description:
        'Fetches the Transaction volume counts day,week,month,year, all',
    },
    WALLETS_TOTAL_BALANCE: {
      summary: 'Get total wallet balances',
      description:
        'Fetches total balance across all wallets, including portfolios and EVM balances',
    },
    TRANSACTION_DATA_VOLUME: {
      summary: 'Retrieve Transaction data volume',
      description:
        'Fetches the Transaction data volume day,week,month,year, all',
    },
    TRANSACTION_DATA: {
      summary: 'Retrieve Transaction data',
      description: 'Fetches the Transaction data',
    },
    TOTAL_INSTALL_UNINSTALL: {
      summary: 'Total Install and Uninstall the application',
      description: 'Total Install and Uninstall the application',
    },
  },
  BLOCKCHAIN_STATUS: {
    LIST: {
      summary: 'Retrieve blockchain list',
      description: 'Fetches the blockchain list',
    },
  },
  SETTINGS: {
    UPDATE_MAINTENANCE_MODE: {
      summary: 'Update maintenance mode',
      description: 'Updates the maintenance mode of the system',
    },
    LIST: {
      summary: 'Retrieve pages list',
      description: 'Fetches the pages list',
    },
    DELETE: {
      summary: 'Delete a banner',
      description: 'Removes a specific banner from the system',
    },
    EDIT: {
      summary: 'Edit a pages',
      description: 'Modifies the details of an existing pages',
    },
    GOOGLE_AUTHENTICATION: {
      summary: 'Retrieve google authentication',
      description: 'Fetches the google authentication',
    },
    CHANGE_PASSWORD: {
      summary: 'Change Password',
      description:
        'Change the Password by entering the new Password so that admin can perform various tasks again.',
    },
  },
  STAKE: {
    LIST: {
      summary: 'Retrieve all stake list',
      description: 'Fetches the stake list',
    },
    UPDATE_STATUS: {
      summary: 'Update stake status',
      description: 'Updates the status of a stake',
    },
  },
  CONTACT_US: {
    LIST: {
      summary: 'Retrieve all contact us list',
      description: 'Fetches the contact us list',
    },
  },
};
