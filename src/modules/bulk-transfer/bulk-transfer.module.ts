import { Module } from '@nestjs/common';
import { BulkTransferController } from './bulk-transfer.controller';
import { BulkTransferProviders } from './bulk-transfer.providers';
import { BulkTransferService } from './bulk-transfer.service';
import { DatabasesModule } from 'src/common/databases/databases.module';

@Module({
  imports: [DatabasesModule],
  controllers: [BulkTransferController],
  providers: [...BulkTransferProviders, BulkTransferService],
  exports: [...BulkTransferProviders, BulkTransferService],
})
export class BulkTransferModule {}
