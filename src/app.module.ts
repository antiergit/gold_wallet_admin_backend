import { Module } from '@nestjs/common';
import { AppService } from './app.service';
import { AppController } from './app.controller';
import { DatabasesModule } from './common/databases/databases.module';
import { UsersModule } from './modules/users/users.module';
import { TokensModule } from './common/tokens/token.module';
import { AdminAuthModule } from './modules/admin-auth/admin-auth.module';
import { TransactionHistoryModule } from './modules/transaction-history/transaction-history.module';
import { NftListModule } from './modules/nft-transaction/nft-transaction.module';
import { RewardCriteriaModule } from './modules/reward-criteria/reward-criteria.module';
import { RewardRequestsModule } from './modules/reward-requests/reward-requests.module';
import { RewardHistoryModule } from './modules/reward-history/reward-history.module';
// import { RabbitMqModule } from './common/rabbit-mq/rabbit-mq.module';
import { TokenListingModule } from './modules/token-listing/token-listing.module';
import { BannersModule } from './modules/banners/banners.module';
import { S3Module } from './common/s3/s3.module';
import { RoleManagementModule } from './modules/role-management/role-management.module';
import { NotificationModule } from './modules/push-notification/notification.module';
import { SettingsModule } from './modules/settings/settings.module';
import { BlockchainStatusModule } from './modules/blockchain-status/blockchain-status.module';
import { HelperModule } from './helpers/helper.module';
import { DashboardModule } from './modules/dashboard/dashboard.module';
import { ConfigModule } from '@nestjs/config';
import { StakeModule } from './modules/stake/stake.module';
import { KafkaModule } from './common/kafka/kafka.module';
import { ContactUsModule } from './modules/contactUs/contact.module';
import { BulkTransferModule } from './modules/bulk-transfer/bulk-transfer.module';
import { OtcModule } from './modules/otc/otc.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      envFilePath: ['.env'],
      ignoreEnvFile: false,
      isGlobal: true,
      cache: true,
    }),
    DatabasesModule,
    UsersModule,
    TokensModule,
    AdminAuthModule,
    TransactionHistoryModule,
    // NftListModule,
    // RewardHistoryModule,
    // RewardCriteriaModule,
    // RewardRequestsModule,
    // RabbitMqModule,
    TokenListingModule,
    // BannersModule,
    // S3Module,
    RoleManagementModule,
    NotificationModule,
    SettingsModule,
    // HelperModule,
    BlockchainStatusModule,
    DashboardModule,
    StakeModule,
    KafkaModule,
    ContactUsModule,
    BulkTransferModule,
    OtcModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
