import { Injectable } from '@nestjs/common';
import { Interval } from '@nestjs/schedule';
import { ArbitrumService } from 'src/common/web3/arb.service';
import { AvaxService } from 'src/common/web3/avax.service';
import { BaseService } from 'src/common/web3/base.service';
import { BscService } from 'src/common/web3/bsc.service';
import { PolkadotService } from 'src/common/web3/dot.service';
import { EthService } from 'src/common/web3/eth.service';
import { LitecoinService } from 'src/common/web3/ltc.service';
import { PolService } from 'src/common/web3/pol.service';
import { TronService } from 'src/common/web3/tron.service';
import { BtcService } from 'src/common/web3/btc.service';
import { DogecoinService } from 'src/common/web3/doge.service';
// import { MantleService } from 'src/common/web3/mnt.service';
import { CronosService } from 'src/common/web3/cro.service';
// import { SuiService } from 'src/common/web3/sui.service';
// import { KaspaService } from 'src/common/web3/kaspa.service';
// import { XrpService } from 'src/common/web3/xrp.service';
import { SolanaService } from 'src/common/web3/sol.service';

@Injectable()
export class CronService {
  constructor(
    private readonly ethService: EthService,
    private readonly bnbService: BscService,
    private readonly polService: PolService,
    private readonly avaxService: AvaxService,
    private readonly arbService: ArbitrumService,
    private readonly baseService: BaseService,
    private readonly polkaDotService: PolkadotService,
    private readonly liteCoinService: LitecoinService,
    private readonly solService: SolanaService,
    private readonly tronService: TronService,
    // private readonly xrpService: XrpService,
    private readonly btcService: BtcService,
    private readonly dogeService: DogecoinService,
    // private readonly mantleService: MantleService,
    private readonly cronesService: CronosService,
    // private readonly suiService: SuiService,
    // private readonly kaspaSerivce: KaspaService,
  ) {}

  @Interval(65000) // ✅ Ethereum - every 65 seconds
  async getEthBlock() {
    console.log('getEthBlock =====================');
    await this.ethService.getEthBlock();
  }

  @Interval(70000) // ✅ Binance Smart Chain - every 70 seconds
  async getBnbBlock() {
    await this.bnbService.getBscBlock();
  }

  @Interval(75000) // ✅ Polygon - every 75 seconds
  async getPolBlock() {
    await this.polService.getPolBlock();
  }

  @Interval(80000) // ✅ Avalanche - every 80 seconds
  async getAvaxBlock() {
    await this.avaxService.getAvaxBlock();
  }

  @Interval(85000) // ✅ Arbitrum - every 85 seconds
  async getArbitrumBlock() {
    await this.arbService.getArbitrumBlock();
  }

  @Interval(90000) // ✅ Base - every 90 seconds
  async getBaseBlock() {
    await this.baseService.getBaseBlock();
  }

  // @Interval(95000) // ✅ Polkadot - every 95 seconds
  // async getPolkadotBlock() {
  //   await this.polkaDotService.getPolkadotBlock();
  // }

  // @Interval(300000) // ✅ Litecoin - every 5 minutes
  // async getLitecoinBlock() {
  //   await this.liteCoinService.getLatestLitecoinBlock();
  // }

  @Interval(105000) // ✅ Solana - every 105 seconds
  async getSolanaBlock() {
    await this.solService.getSolanaBlock();
  }

  @Interval(110000) // ✅ Tron - every 110 seconds
  async getTronBlock() {
    await this.tronService.getTronBlock();
  }

  // @Interval(115000) // ✅ XRP Ledger - every 115 seconds
  // async getXrpLedger() {
  //   await this.xrpService.getLatestLedgerInfo();
  // }

  @Interval(900000) // ✅ Bitcoin - every 15 minutes
  async getBTCBlock() {
    await this.btcService.getBTCBlock();
  }

  // @Interval(125000) // ✅ Dogecoin - every 125 seconds
  // async getDogecoinBlock() {
  //   await this.dogeService.getDogecoinBlockStatus();
  // }

  // @Interval(130000) // ✅ Mantle - every 130 seconds
  // async getMantleBlock() {
  //   await this.mantleService.getMantleBlockStatus();
  // }

  @Interval(135000) // ✅ Cronos - every 135 seconds
  async getCronosBlock() {
    await this.cronesService.getCronosBlockStatus();
  }

  // @Interval(140000) // ✅ Sui - every 140 seconds
  // async getSuiBlock() {
  //   await this.suiService.getSuiBlockStatus();
  // }

  // @Interval(145000) // ✅ Kaspa - every 145 seconds
  // async getKaspaBlock() {
  //   await this.kaspaSerivce.getKaspaBlockStatus();
  // }
}
