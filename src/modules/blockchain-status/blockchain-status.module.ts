import { Module } from '@nestjs/common';
import { BlockchainStatusController } from './blockchain-status.controller';
import { BlockchainStatusProviders } from './blockchain-status.providers';
import { BlockchainStatusService } from './blockchain-status.service';
import { DatabasesModule } from 'src/common/databases/databases.module';

@Module({
  imports: [DatabasesModule],
  controllers: [BlockchainStatusController],
  providers: [...BlockchainStatusProviders, BlockchainStatusService],
  exports: [...BlockchainStatusProviders, BlockchainStatusService],
})
export class BlockchainStatusModule {}
