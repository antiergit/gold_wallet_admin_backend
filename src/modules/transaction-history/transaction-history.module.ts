import { Module } from '@nestjs/common';
import { TransactionHistoryController } from './transaction-history.controller';
import { TransactionHistoryProviders } from './transaction-history.providers';
import { TransactionHistoryService } from './transaction-history.service';
import { DatabasesModule } from 'src/common/databases/databases.module';

@Module({
  imports: [DatabasesModule],
  controllers: [TransactionHistoryController],
  providers: [...TransactionHistoryProviders, TransactionHistoryService],
  exports: [...TransactionHistoryProviders, TransactionHistoryService],
})
export class TransactionHistoryModule {}
