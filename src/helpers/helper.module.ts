import { Module } from '@nestjs/common';
import { ScheduleModule } from '@nestjs/schedule';
import { CronService } from './cron.service';
import { EthService } from 'src/common/web3/eth.service';
import { BlockchainStatusService } from 'src/modules/blockchain-status/blockchain-status.service'; // Import service
import { BscService } from 'src/common/web3/bsc.service';
import { PolService } from 'src/common/web3/pol.service';
import { AvaxService } from 'src/common/web3/avax.service';
import { ArbitrumService } from 'src/common/web3/arb.service';
import { BaseService } from 'src/common/web3/base.service';
import { PolkadotService } from 'src/common/web3/dot.service';
import { LitecoinService } from 'src/common/web3/ltc.service';
import { TronService } from 'src/common/web3/tron.service';
import { BtcService } from 'src/common/web3/btc.service';
import { BlockchainStatusModule } from 'src/modules/blockchain-status/blockchain-status.module'; // Import module
import { AppsFlyerService } from './appsFlyer.service';
import { SolanaService } from 'src/common/web3/sol.service';
// import { KaspaService } from 'src/common/web3/kaspa.service';
// import { SuiService } from 'src/common/web3/sui.service';
// import { MantleService } from 'src/common/web3/mnt.service';
import { DogecoinService } from 'src/common/web3/doge.service';
// import { XrpService } from 'src/common/web3/xrp.service';
import { CronosService } from 'src/common/web3/cro.service';
import { CmcService } from './cmc.service';

@Module({
  imports: [ScheduleModule.forRoot(), BlockchainStatusModule], // Add module
  providers: [
    CronService,
    CmcService,
    EthService,
    BlockchainStatusService, // Add service
    BscService,
    PolService,
    AvaxService,
    ArbitrumService,
    BaseService,
    PolkadotService,
    LitecoinService,
    SolanaService,
    TronService,
    BtcService,
    // AppsFlyerService,
    // KaspaService,
    // SuiService,
    // MantleService,
    DogecoinService,
    // XrpService,
    CronosService,
  ],
  exports: [BlockchainStatusService], // Export if needed in other modules
})
export class HelperModule {}
