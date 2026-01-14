import { Injectable, Logger } from '@nestjs/common';
import Web3 from 'web3';
import { ERC20_ABI } from '../databases/token-config/tokenStandard.config';
import { EM } from 'src/constants';
import { BlockchainStatusService } from 'src/modules/blockchain-status/blockchain-status.service';

@Injectable()
export class PolService {
  private readonly logger = new Logger(PolService.name);
  private polMainnetWeb3: Web3;
  private polTestnetWeb3: Web3;
  private ERC20_ABI: any = ERC20_ABI;

  constructor(
    private readonly blockchainStatusService: BlockchainStatusService,
  ) {
    this.polMainnetWeb3 = this.createWeb3Instance(EM.WEB3.POL_FULLNODE);
    this.polTestnetWeb3 = this.createWeb3Instance(EM.WEB3.POL_PUBLICNODE);
  }

  private createWeb3Instance(url: string): Web3 {
    return new Web3(new Web3.providers.HttpProvider(url));
  }

  async getPolBlock() {
    try {
      const [mainnetBlock, testnetBlock] = await Promise.all([
        this.polMainnetWeb3.eth.getBlock('latest'),
        this.polTestnetWeb3.eth.getBlock('latest'),
      ]);

      const mainnet = mainnetBlock?.number;
      const testnet = testnetBlock?.number;

      if (mainnet === undefined || testnet === undefined) {
        throw new Error('Block number missing in response');
      }

      if (BigInt(mainnet) + 10n < BigInt(testnet)) {
        await this.blockchainStatusService.updateBlockchainStatus(
          'pol',
          'degraded',
        );
      } else {
        await this.blockchainStatusService.updateBlockchainStatus(
          'pol',
          'available',
        );
      }

      return {
        mainnet,
        testnet,
      };
    } catch (error: any) {
      this.logger.error(
        'Error fetching latest blocks from Mainnet or Testnet:',
        error,
      );
      await this.blockchainStatusService.updateBlockchainStatus('pol', 'down');
      return null;
    }
  }

  async smartContractINFO(contract_address: string) {
    try {
      const contract = new this.polMainnetWeb3.eth.Contract(
        this.ERC20_ABI,
        contract_address,
      );

      const coin_name = await contract.methods.name().call();
      const coin_symbol = await contract.methods.symbol().call();
      const decimals = await contract.methods.decimals().call();

      const data: any = {
        coin_name,
        coin_symbol,
        coin_image: '',
        price_source_slug: 'price_source_slug',
        decimals,
      };

      return data || null;
    } catch (error: any) {
      this.logger.error('PolHelper SmartContract_INFO error >>', error);
      return null;
    }
  }
}
