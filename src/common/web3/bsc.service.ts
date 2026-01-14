import { Injectable, Logger } from '@nestjs/common';
import Web3 from 'web3';
import { ERC20_ABI } from '../databases/token-config/tokenStandard.config';
import { EM } from 'src/constants';
import { BlockchainStatusService } from 'src/modules/blockchain-status/blockchain-status.service';

@Injectable()
export class BscService {
  private web3Mainnet: Web3;
  private web3Testnet: Web3;
  private BEP20_ABI = ERC20_ABI;

  constructor(
    private readonly blockchainStatusService: BlockchainStatusService,
  ) {
    this.web3Mainnet = this.createWeb3Instance(EM.WEB3.BNB_FULLNODE);
    this.web3Testnet = this.createWeb3Instance(EM.WEB3.BNB_PUBLICNODE);
  }

  private createWeb3Instance(url: string): Web3 {
    return new Web3(new Web3.providers.HttpProvider(url));
  }

  async smartContractINFO(contract_address: string) {
    try {
      const contract = new this.web3Mainnet.eth.Contract(
        this.BEP20_ABI,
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

      return data;
    } catch (error) {
      console.error(`BscHelper.smartContractINFO error >>`, error);
      return null;
    }
  }
  async getBscBlock() {
    try {
      const [latestBlockMainnet, latestBlockTestnet] = await Promise.all([
        this.web3Mainnet.eth.getBlock('latest'),
        this.web3Testnet.eth.getBlock('latest'),
      ]);

      // Ensure both block numbers are treated as BigInt
      if (
        BigInt(latestBlockMainnet.number) + 10n <
        BigInt(latestBlockTestnet.number)
      ) {
        await this.blockchainStatusService.updateBlockchainStatus(
          'bnb',
          'degraded',
        );
      } else {
        await this.blockchainStatusService.updateBlockchainStatus(
          'bnb',
          'available',
        );
      }
      return {
        mainnet: latestBlockMainnet.number,
        testnet: latestBlockTestnet.number,
      };
    } catch (error) {
      await this.blockchainStatusService.updateBlockchainStatus('bnb', 'down');
      Logger.error('Error fetching the latest block from BSC:', error.message);
      return null;
    }
  }
}
