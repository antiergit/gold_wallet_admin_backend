import { Injectable, Logger } from '@nestjs/common';
import { EM } from 'src/constants';
import { TronWeb } from 'tronweb';
import { BlockchainStatusService } from 'src/modules/blockchain-status/blockchain-status.service';

@Injectable()
export class TronService {
  private tronWebMainnet: any;
  private tronWebTestnet: any;

  constructor(
    private readonly blockchainStatusService: BlockchainStatusService,
  ) {
    this.tronWebMainnet = new TronWeb({
      fullHost: EM.WEB3.TRON_FULLNODE,
      headers: {
        apiKey: EM.WEB3.TRX_API_KEY,
      },
    });

    this.tronWebTestnet = new TronWeb({
      fullHost: EM.WEB3.TRON_PUBLICNODE,
      headers: {
        apiKey: EM.WEB3.TRX_PUBLIC_API_KEY,
      },
    });
  }

  async smartContractINFO(trc20ContractAddress: string) {
    try {
      const contract = await this.tronWebMainnet
        .contract()
        .at(trc20ContractAddress);
      const coin_name = await contract?.name().call();
      const coin_symbol = await contract?.symbol().call();
      const decimals = await contract?.decimals().call();

      if (!coin_name || !coin_symbol || !decimals) {
        Logger.error('One or more contract properties are missing.');
        return null;
      }

      const data: any = {
        coin_name,
        coin_symbol,
        coin_image: '',
        price_source_slug: 'price_source_slug',
        decimals: decimals.toString(),
      };

      if (decimals._hex != undefined) {
        data.decimals = await this.tronWebMainnet.toDecimal(decimals._hex);
      }
      return data;
    } catch (error) {
      Logger.error('Error fetching smart contract info:', error);
      return null;
    }
  }

  async getTronBlock() {
    try {
      const [latestBlockMainnet, latestBlockTestnet] = await Promise.all([
        this.tronWebMainnet.trx.getCurrentBlock(),
        this.tronWebTestnet.trx.getCurrentBlock(),
      ]);

      if (
        parseInt(latestBlockMainnet.blockID, 16) + 10 <
        parseInt(latestBlockTestnet.blockID, 16)
      ) {
        await this.blockchainStatusService.updateBlockchainStatus(
          'tron',
          'degraded',
        );
      } else {
        await this.blockchainStatusService.updateBlockchainStatus(
          'tron',
          'available',
        );
      }
      return {
        mainnet: parseInt(latestBlockMainnet.blockID, 16),
        testnet: parseInt(latestBlockTestnet.blockID, 16),
      };
    } catch (error) {
      Logger.error('Error fetching the latest block:', error);
      await this.blockchainStatusService.updateBlockchainStatus('tron', 'down');

      const status = error.message.includes('Timeout') ? 'degraded' : 'down';
      return { status, error: error.message };
    }
  }

  async getTronAccountInfo(address: string) {
    try {
      const account = await this.tronWebMainnet.trx.getAccount(address);
      Logger.log('Tron account info retrieved:', account);
      return account;
    } catch (error) {
      Logger.error('Error retrieving Tron account info:', error);
      return null;
    }
  }
}
