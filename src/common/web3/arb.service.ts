import { Injectable, Logger } from '@nestjs/common';
import Web3 from 'web3';
import { ERC20_ABI } from '../databases/token-config/tokenStandard.config';
import { EM } from 'src/constants';
import { BlockchainStatusService } from 'src/modules/blockchain-status/blockchain-status.service';

@Injectable()
export class ArbitrumService {
  private readonly logger = new Logger(ArbitrumService.name);
  private web3Mainnet: Web3;
  private web3Testnet: Web3;
  private ERC20_ABI = ERC20_ABI;

  constructor(
    private readonly blockchainStatusService: BlockchainStatusService,
  ) {
    this.web3Mainnet = this.createWeb3Instance(EM.WEB3.ARBITRUM_FULLNODE);
    this.web3Testnet = this.createWeb3Instance(EM.WEB3.ARBITRUM_PUBLICNODE);
  }

  private createWeb3Instance(url: string): Web3 {
    return new Web3(new Web3.providers.HttpProvider(url));
  }
  async smartContractINFO(contract_address: string) {
    try {
      const contract = new this.web3Mainnet.eth.Contract(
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
      this.logger.error(`Arbitrum SmartContract_INFO error >>`, error);
      return null;
    }
  }

  async getArbitrumBlock() {
    try {
      const [latestBlockMainnet, latestBlockTestnet] = await Promise.all([
        this.web3Mainnet.eth.getBlock('latest'),
        this.web3Testnet.eth.getBlock('latest'),
      ]);

      const mainnetBlock = latestBlockMainnet.number;
      const testnetBlock = latestBlockTestnet.number;

      if (mainnetBlock === undefined || testnetBlock === undefined) {
        throw new Error('Block number missing in response');
      }

      if (BigInt(mainnetBlock) + 10n < BigInt(testnetBlock)) {
        await this.blockchainStatusService.updateBlockchainStatus(
          'arb',
          'degraded',
        );
      } else {
        await this.blockchainStatusService.updateBlockchainStatus(
          'arb',
          'available',
        );
      }

      return {
        mainnet: mainnetBlock,
        testnet: testnetBlock,
      };
    } catch (error) {
      this.logger.error(
        'Error fetching the latest block from Arbitrum:',
        error,
      );
      await this.blockchainStatusService.updateBlockchainStatus('arb', 'down');
      return null;
    }
  }
}
