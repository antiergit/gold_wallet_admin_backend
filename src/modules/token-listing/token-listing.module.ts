import { forwardRef, Module } from '@nestjs/common';
import { DatabasesModule } from 'src/common/databases/databases.module';
import { TokenListingController } from './token-listing.controller';
import { TokenListingProviders } from './token-listing.providers';
import { TokenListingService } from './token-listing.service';
import { RedisService } from 'src/helpers/redis.service';
import { S3Service } from 'src/common/s3/s3.service';
import { CmcService } from 'src/helpers/cmc.service';
// import { RabbitMqModule } from 'src/common/rabbit-mq/rabbit-mq.module';
import { coinZoneService } from 'src/helpers/coinZone.service';
import { BscService } from 'src/common/web3/bsc.service';
import { EthService } from 'src/common/web3/eth.service';
import { PolService } from 'src/common/web3/pol.service';
import { AvaxService } from 'src/common/web3/avax.service';
import { SolanaService } from 'src/common/web3/sol.service';
import { TronService } from 'src/common/web3/tron.service';
import { BlockchainStatusModule } from '../blockchain-status/blockchain-status.module';
import { KafkaModule } from 'src/common/kafka/kafka.module';
import { ArbitrumService } from 'src/common/web3/arb.service';
import { CronosService } from 'src/common/web3/cro.service';
import { CeloService } from 'src/common/web3/celo.service';
import { BaseService } from 'src/common/web3/base.service';
import { LitecoinService } from 'src/common/web3/ltc.service';
@Module({
  imports: [
    DatabasesModule,
    forwardRef(() => KafkaModule),
    BlockchainStatusModule,
  ],
  controllers: [TokenListingController],
  providers: [
    ...TokenListingProviders,
    TokenListingService,
    RedisService,
    S3Service,
    CmcService,
    coinZoneService,
    BscService,
    EthService,
    PolService,
    AvaxService,
    SolanaService,
    TronService,
    ArbitrumService,
    CronosService,
    CeloService,
    BaseService,
    LitecoinService,
  ],
  exports: [...TokenListingProviders, TokenListingService],
})
export class TokenListingModule {}
