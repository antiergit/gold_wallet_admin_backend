import { Injectable, Logger } from '@nestjs/common';
import Web3 from 'web3';
import { ERC20_ABI } from '../databases/token-config/tokenStandard.config';
import { EM } from 'src/constants';
import { BlockchainStatusService } from 'src/modules/blockchain-status/blockchain-status.service';

@Injectable()
export class AvaxService {
  private avaxWebMainnet: Web3;
  private avaxWebTestnet: Web3;
  private ERC20_ABI: any = ERC20_ABI;

  constructor(
    private readonly blockchainStatusService: BlockchainStatusService,
  ) {
    this.avaxWebMainnet = this.createWeb3Instance(EM.WEB3.AVAX_FULLNODE);
    this.avaxWebTestnet = this.createWeb3Instance(EM.WEB3.AVAX_PUBLICNODE);
  }

  private createWeb3Instance(url: string): Web3 {
    return new Web3(new Web3.providers.HttpProvider(url));
  }

  async smartContractINFO(contract_address: string) {
    try {
      const contract = new this.avaxWebMainnet.eth.Contract(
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
      if (!data) {
        return null;
      }

      return data;
    } catch (error: any) {
      console.error(`PolHelper SmartContract_INFO error >>`, error);
      return null;
    }
  }

  async getAvaxBlock() {
    try {
      const [latestBlockMainnet, latestBlockTestnet] = await Promise.all([
        this.avaxWebMainnet.eth.getBlock('latest'),
        this.avaxWebTestnet.eth.getBlock('latest'),
      ]);

      // Ensure both block numbers are treated as BigInt
      if (
        BigInt(latestBlockMainnet.number) + 10n <
        BigInt(latestBlockTestnet.number)
      ) {
        await this.blockchainStatusService.updateBlockchainStatus(
          'avax',
          'degraded',
        );
      } else {
        await this.blockchainStatusService.updateBlockchainStatus(
          'avax',
          'available',
        );
      }
      return {
        mainnet: latestBlockMainnet.number,
        testnet: latestBlockTestnet.number,
      };
    } catch (error) {
      await this.blockchainStatusService.updateBlockchainStatus('avax', 'down');
      Logger.error('Error fetching the latest block from Avalanche:', error);
      return null;
    }
  }
}
