import { Injectable, Logger } from '@nestjs/common';
import Web3 from 'web3';
import { ERC20_ABI } from '../databases/token-config/tokenStandard.config';
import { EM } from 'src/constants';
import { BlockchainStatusService } from 'src/modules/blockchain-status/blockchain-status.service';

@Injectable()
export class EthService {
  private ethWeb3Mainnet: Web3;
  private ethWeb3Testnet: Web3;
  private readonly ERC20_ABI = ERC20_ABI;

  constructor(
    private readonly blockchainStatusService: BlockchainStatusService, // ✅ Injected properly
  ) {
    if (!EM.WEB3.ETH_FULLNODE || !EM.WEB3.ETH_PUBLICNODE) {
      Logger.error('Ethereum fullnode or public node URL is missing');
      throw new Error('Missing Ethereum node URLs in configuration');
    }

    this.ethWeb3Mainnet = this.createWeb3Instance(EM.WEB3.ETH_FULLNODE);
    this.ethWeb3Testnet = this.createWeb3Instance(EM.WEB3.ETH_PUBLICNODE);
  }

  private createWeb3Instance(url: string): Web3 {
    return new Web3(new Web3.providers.HttpProvider(url));
  }

  async smartContractINFO(contract_address: string) {
    try {
      const contract = new this.ethWeb3Mainnet.eth.Contract(
        this.ERC20_ABI,
        contract_address,
      );

      const [coin_name, coin_symbol, decimals] = await Promise.all([
        contract.methods.name().call(),
        contract.methods.symbol().call(),
        contract.methods.decimals().call(),
      ]);

      return {
        coin_name,
        coin_symbol,
        coin_image: '',
        cmc_id: 0,
        decimals,
      };
    } catch (error) {
      Logger.error(
        `Error fetching smart contract info: ${error.message}`,
        error,
      );
      return null;
    }
  }

  async getEthBlock() {
    try {
      const [latestBlockMainnet, latestBlockTestnet] = await Promise.all([
        this.ethWeb3Mainnet.eth.getBlock('latest'),
        this.ethWeb3Testnet.eth.getBlock('latest'),
      ]);

      // Ensure both block numbers are treated as BigInt
      if (
        BigInt(latestBlockMainnet.number) + 100n <
        BigInt(latestBlockTestnet.number)
      ) {
        await this.blockchainStatusService.updateBlockchainStatus(
          'eth',
          'degraded',
        );
      } else {
        await this.blockchainStatusService.updateBlockchainStatus(
          'eth',
          'available',
        );
      }

      return {
        mainnet: latestBlockMainnet.number,
        testnet: latestBlockTestnet.number,
      };
    } catch (error) {
      await this.blockchainStatusService.updateBlockchainStatus('eth', 'down');
      Logger.error(`Error fetching Ethereum block: ${error.message}`, error);
      return null;
    }
  }
}
