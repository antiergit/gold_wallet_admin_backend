import { Module } from '@nestjs/common';
import { DatabasesModule } from 'src/common/databases/databases.module';
import { NftListController } from './nft-transaction.controller';
import { NftListProviders } from './nft-transaction.providers';
import { NftListService } from './nft-transaction.service';

@Module({
  imports: [DatabasesModule],
  controllers: [NftListController],
  providers: [...NftListProviders, NftListService],
  exports: [...NftListProviders, NftListService],
})
export class NftListModule {}
