import { Injectable, Logger } from '@nestjs/common';
import Web3 from 'web3';
import { ERC20_ABI } from '../databases/token-config/tokenStandard.config';
import { EM } from 'src/constants';
import { BlockchainStatusService } from 'src/modules/blockchain-status/blockchain-status.service';

@Injectable()
export class CeloService {
  private celoWeb3Mainnet: Web3 | null = null;
  private celoWeb3Testnet: Web3 | null = null;
  private readonly ERC20_ABI = ERC20_ABI;
  private isInitialized = false;

  constructor(
    private readonly blockchainStatusService: BlockchainStatusService,
  ) {
    // Initialize Web3 connections lazily
    this.initializeWeb3Connections();
  }

  private async initializeWeb3Connections(): Promise<void> {
    if (this.isInitialized) return;

    try {
      if (!EM.WEB3.CELO_FULLNODE || !EM.WEB3.CELO_PUBLICNODE) {
        Logger.error('Celo fullnode or public node URL is missing');
        throw new Error('Missing Celo node URLs in configuration');
      }

      this.celoWeb3Mainnet = this.createWeb3Instance(EM.WEB3.CELO_FULLNODE);
      this.celoWeb3Testnet = this.createWeb3Instance(EM.WEB3.CELO_PUBLICNODE);
      this.isInitialized = true;
      Logger.log('Celo Web3 connections initialized successfully');
    } catch (error) {
      Logger.error('Failed to initialize Celo Web3 connections', error);
      // Don't throw error to prevent startup failure
    }
  }

  private createWeb3Instance(url: string): Web3 {
    return new Web3(new Web3.providers.HttpProvider(url));
  }

  private async ensureInitialized(): Promise<void> {
    if (!this.isInitialized) {
      await this.initializeWeb3Connections();
    }
    
    if (!this.celoWeb3Mainnet || !this.celoWeb3Testnet) {
      throw new Error('Celo Web3 connections not available');
    }
  }

  async smartContractINFO(contract_address: string) {
    try {
      await this.ensureInitialized();
      
      const contract = new this.celoWeb3Mainnet!.eth.Contract(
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
        `Error fetching Celo smart contract info: ${error.message}`,
        error,
      );
      return null;
    }
  }

  async getCeloBlock() {
    try {
      await this.ensureInitialized();
      
      const [latestBlockMainnet, latestBlockTestnet] = await Promise.all([
        this.celoWeb3Mainnet!.eth.getBlock('latest'),
        this.celoWeb3Testnet!.eth.getBlock('latest'),
      ]);

      // Ensure both block numbers are treated as BigInt
      if (
        BigInt(latestBlockMainnet.number) + 100n <
        BigInt(latestBlockTestnet.number)
      ) {
        await this.blockchainStatusService.updateBlockchainStatus(
          'celo',
          'degraded',
        );
      } else {
        await this.blockchainStatusService.updateBlockchainStatus(
          'celo',
          'available',
        );
      }

      return {
        mainnet: latestBlockMainnet.number,
        testnet: latestBlockTestnet.number,
      };
    } catch (error) {
      await this.blockchainStatusService.updateBlockchainStatus('celo', 'down');
      Logger.error(`Error fetching Celo block: ${error.message}`, error);
      return null;
    }
  }

  /**
   * Get Celo native token balance
   */
  async getCeloBalance(wallet_address: string) {
    try {
      await this.ensureInitialized();
      
      const balance = await this.celoWeb3Mainnet!.eth.getBalance(wallet_address);
      return this.celoWeb3Mainnet!.utils.fromWei(Number(balance), 'ether');
    } catch (error) {
      Logger.error(`Error fetching Celo balance: ${error.message}`, error);
      return null;
    }
  }

  /**
   * Get CELO token balance (Celo's native token)
   */
  async getCELOTokenBalance(wallet_address: string) {
    try {
      await this.ensureInitialized();
      
      // CELO token contract address on mainnet
      const celoTokenAddress = '0x471EcE3750Da237f93B8E339c536989b8978a438';
      
      const contract = new this.celoWeb3Mainnet!.eth.Contract(
        this.ERC20_ABI,
        celoTokenAddress,
      );

      const balance = await contract.methods.balanceOf(wallet_address).call();
      const decimals = await contract.methods.decimals().call();
      
      return this.celoWeb3Mainnet!.utils.fromWei(Number(balance), 'ether');
    } catch (error) {
      Logger.error(`Error fetching CELO token balance: ${error.message}`, error);
      return null;
    }
  }

  /**
   * Get cUSD stablecoin balance
   */
  async getCUSDBalance(wallet_address: string) {
    try {
      await this.ensureInitialized();
      
      // cUSD token contract address on mainnet
      const cusdTokenAddress = '0x765DE816845861e75A25fCA122bb6898B8B1282a';
      
      const contract = new this.celoWeb3Mainnet!.eth.Contract(
        this.ERC20_ABI,
        cusdTokenAddress,
      );

      const balance = await contract.methods.balanceOf(wallet_address).call();
      const decimals = await contract.methods.decimals().call();
      
      return this.celoWeb3Mainnet!.utils.fromWei(Number(balance), 'ether');
    } catch (error) {
      Logger.error(`Error fetching cUSD balance: ${error.message}`, error);
      return null;
    }
  }

  /**
   * Get cEUR stablecoin balance
   */
  async getCEURBalance(wallet_address: string) {
    try {
      await this.ensureInitialized();
      
      // cEUR token contract address on mainnet
      const ceurTokenAddress = '0xD8763CBa276a3738E6DE85b4b3bF5FDed6D6cA73';
      
      const contract = new this.celoWeb3Mainnet!.eth.Contract(
        this.ERC20_ABI,
        ceurTokenAddress,
      );

      const balance = await contract.methods.balanceOf(wallet_address).call();
      const decimals = await contract.methods.decimals().call();
      
      return this.celoWeb3Mainnet!.utils.fromWei(Number(balance), 'ether');
    } catch (error) {
      Logger.error(`Error fetching cEUR balance: ${error.message}`, error);
      return null;
    }
  }
} 