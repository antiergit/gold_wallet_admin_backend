# Zookeeper-Only Configuration Setup

## Overview
This project now uses Zookeeper as the **only** source of configuration. All environment variables are loaded from Zookeeper, except for the Zookeeper connection parameters themselves.

## Environment File Setup

Create a `.env` file in your project root with **ONLY** Zookeeper connection parameters:

```bash
# Zookeeper Configuration Only
# All other configuration variables are loaded from Zookeeper

ZOOKEEPER_HOST=localhost:2181
ZOOKEEPER_PATH=/gold_pay_admin
```

## Zookeeper Configuration JSON

Store the following JSON configuration in Zookeeper at the path `/gold_pay_admin`:

```json
{
  "SERVICE_NAME": "gold-pay-admin",
  "SERVICE_HOST": "0.0.0.0",
  "SERVICE_PORT": "3002",
  "NODE_ENV": "development",
  "CMC_API_ENDPOINT": "https://pro-api.coinmarketcap.com/v1",
  "CMC_API_KEY": "your-cmc-api-key",
  "COINZONE_API_ENDPOINT": "https://api.coinzone.com",
  "COIN_ZONE_KEY": "your-coinzone-key",
  "DEFAULT_ADMIN_PASSWORD": "admin123",
  "APPSFLYER_DEV_KEY": "your-appsflyer-dev-key",
  "IOS_APP_ID": "your-ios-app-id",
  "ANDROID_APP_ID": "your-android-app-id",
  "JWT_ACCESS_SECRET": "your-jwt-access-secret-key-very-long-and-secure",
  "JWT_REFRESH_SECRET": "your-jwt-refresh-secret-key-very-long-and-secure",
  "FORGOT_PASS_URL": "https://your-domain.com/forgot-password",
  "ENCDECRYPT_KEY": "your-encryption-key",
  "SESSION_SECRET": "your-session-secret",
  "DB_HOST": "localhost",
  "DB_PORT": "3306",
  "DB_USER": "root",
  "DB_PASS": "your-db-password",
  "DB_DIALECT": "mysql",
  "DB_NAME": "gold_pay_admin",
  "MAILTRAP_USERNAME": "your-mailtrap-username",
  "MAILTRAP_PASSWORD": "your-mailtrap-password",
  "S3_ACCESS_ID": "your-s3-access-id",
  "S3_SECRET_KEY": "your-s3-secret-key",
  "S3_FOLDER": "uploads",
  "S3_BUCKET": "your-s3-bucket-name",
  "S3_PATH": "https://your-bucket.s3.amazonaws.com",
  "S3_COIN_IMAGE_FOLDER": "coins",
  "REDIS_HOST": "localhost",
  "REDIS_PORT": "6379",
  "REDIS_DB": "0",
  "ETH_FULLNODE": "https://mainnet.infura.io/v3/your-project-id",
  "BTC_FULLNODE": "https://btc.getblock.io/your-api-key/mainnet",
  "BTC_NOWNODE_API_KEY": "your-nownode-api-key",
  "ETH_PUBLICNODE": "https://eth.public-rpc.com",
  "BTC_PUBLICNODE": "https://btc.public-rpc.com",
  "BNB_FULLNODE": "https://bsc-dataseed.binance.org",
  "BNB_PUBLICNODE": "https://bsc.public-rpc.com",
  "ARBITRUM_FULLNODE": "https://arb1.arbitrum.io/rpc",
  "ARBITRUM_PUBLICNODE": "https://arbitrum.public-rpc.com",
  "AVAX_FULLNODE": "https://api.avax.network/ext/bc/C/rpc",
  "AVAX_PUBLICNODE": "https://avax.public-rpc.com",
  "BASE_FULLNODE": "https://mainnet.base.org",
  "BASE_PUBLICNODE": "https://base.public-rpc.com",
  "DOT_FULLNODE": "wss://rpc.polkadot.io",
  "DOT_PUBLICNODE": "wss://polkadot.public-rpc.com",
  "LITE_FULLNODE": "https://litecoin.public-rpc.com",
  "LITE_PUBLICNODE": "https://litecoin.public-rpc.com",
  "SOL_FULLNODE": "https://api.mainnet-beta.solana.com",
  "SOL_PUBLICNODE": "https://solana.public-rpc.com",
  "TRON_FULLNODE": "https://api.trongrid.io",
  "TRON_PUBLICNODE": "https://tron.public-rpc.com",
  "TRX_PUBLIC_API_KEY": "your-trx-public-api-key",
  "TRX_API_KEY": "your-trx-api-key",
  "POL_FULLNODE": "https://polygon-rpc.com",
  "POL_PUBLICNODE": "https://polygon.public-rpc.com",
  "XRP_FULLNODE": "wss://xrplcluster.com",
  "XRP_PUBLICNODE": "wss://xrpl.public-rpc.com",
  "SUI_FULLNODE": "https://fullnode.mainnet.sui.io",
  "CRO_FULLNODE": "https://evm.cronos.org",
  "MNT_FULLNODE": "https://rpc.mantle.xyz",
  "DOGE_API_URL": "https://api.dogecoin.com",
  "DOGE_API_KEY": "your-doge-api-key",
  "KASPA_NODE": "https://api.kaspa.org",
  "KASPA_NODE_KEY": "your-kaspa-node-key",
  "LTC_API_URL": "https://api.litecoin.com",
  "LTC_API_KEY": "your-ltc-api-key"
}
```

## Setup Instructions

### 1. Start Zookeeper Server

```bash
# Using Docker
docker run -d --name zookeeper -p 2181:2181 zookeeper:latest

# Or using local installation
zkServer.sh start
```

### 2. Create Configuration in Zookeeper

```bash
# Connect to Zookeeper CLI
zkCli.sh -server localhost:2181

# Create the configuration node with the JSON data above
create /gold_pay_admin '{"SERVICE_NAME":"gold-pay-admin","SERVICE_HOST":"0.0.0.0","SERVICE_PORT":"3002","NODE_ENV":"development","DB_HOST":"localhost","DB_PORT":"3306","DB_USER":"root","DB_PASS":"password","DB_DIALECT":"mysql","DB_NAME":"gold_pay_admin","JWT_ACCESS_SECRET":"your-secret","REDIS_HOST":"localhost","REDIS_PORT":"6379","REDIS_DB":"0"}'
```

### 3. Verify Configuration

```bash
# In Zookeeper CLI
get /gold_pay_admin
```

### 4. Start the Application

```bash
# Install dependencies
npm install

# Start the application
npm run start:dev
```

## Code Changes Made

### 1. `src/constants/environments.constant.ts`
- Removed `dotenv` import and configuration
- Added comment indicating Zookeeper-only configuration

### 2. `src/app.module.ts`
- Updated `ConfigModule` to ignore `.env` files
- Set `ignoreEnvFile: true`

### 3. `src/main.ts`
- Enhanced error handling for Zookeeper-only approach
- Application exits if Zookeeper configuration cannot be loaded

### 4. `src/common/zookeeper/zookeeper.service.ts`
- Already implemented with proper error handling
- Loads all configuration from Zookeeper

## Benefits of This Approach

1. **Single Source of Truth**: All configuration in one place
2. **No Local Config Files**: No sensitive data in version control
3. **Centralized Management**: Easy to update without redeployment
4. **Environment Consistency**: Same structure across environments
5. **Security**: Sensitive data not exposed in files

## Environment-Specific Configuration

For different environments, you can use different Zookeeper paths:

```bash
# Development
ZOOKEEPER_PATH=/gold_pay_admin/dev

# Staging
ZOOKEEPER_PATH=/gold_pay_admin/staging

# Production
ZOOKEEPER_PATH=/gold_pay_admin/prod
```

## Troubleshooting

### Application Won't Start
- Ensure Zookeeper server is running
- Verify Zookeeper connection parameters in `.env`
- Check if configuration node exists in Zookeeper
- Validate JSON format in Zookeeper

### Configuration Not Loading
- Check Zookeeper logs for connection issues
- Verify the path `/gold_pay_admin` exists
- Ensure JSON is valid and properly formatted

### Missing Environment Variables
- Check if all required variables are in Zookeeper JSON
- Verify variable names match exactly (case-sensitive)
- Restart application after updating Zookeeper configuration

## Production Considerations

1. **High Availability**: Use Zookeeper ensemble
2. **Security**: Enable Zookeeper authentication
3. **Backup**: Regular backup of configuration data
4. **Monitoring**: Monitor Zookeeper cluster health
5. **Versioning**: Consider versioning configuration changes 