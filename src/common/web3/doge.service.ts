import { Injectable, Logger } from '@nestjs/common';
import axios, { AxiosInstance } from 'axios';
import { EM } from 'src/constants';
import { BlockchainStatusService } from 'src/modules/blockchain-status/blockchain-status.service';

@Injectable()
export class DogecoinService {
  private readonly logger = new Logger(DogecoinService.name);
  private mainnetClient: AxiosInstance;
  private testnetClient: AxiosInstance;

  constructor(
    private readonly blockchainStatusService: BlockchainStatusService,
  ) {
    this.mainnetClient = axios.create({
      baseURL: EM.WEB3.DOGE_API_URL,
      headers: {
        'X-API-Key': EM.WEB3.DOGE_API_KEY,
        'Content-Type': 'application/json',
      },
    });

    this.testnetClient = axios.create({
      baseURL: EM.WEB3.DOGE_API_URL,
      headers: {
        'X-API-Key': EM.WEB3.DOGE_API_KEY,
        'Content-Type': 'application/json',
      },
    });
  }

  private async rpcCall(
    client: AxiosInstance,
    method: string,
    params: any[] = [],
  ): Promise<any> {
    const response = await client.post('', {
      jsonrpc: '1.0',
      id: method,
      method,
      params,
    });
    return response.data.result;
  }

  async getDogecoinBlockStatus() {
    try {
      const [mainnetBlock, testnetBlock] = await Promise.all([
        this.rpcCall(this.mainnetClient, 'getblockcount'),
        this.rpcCall(this.testnetClient, 'getblockcount'),
      ]);

      if (BigInt(mainnetBlock) + 10n < BigInt(testnetBlock)) {
        await this.blockchainStatusService.updateBlockchainStatus(
          'doge',
          'degraded',
        );
      } else {
        await this.blockchainStatusService.updateBlockchainStatus(
          'doge',
          'available',
        );
      }

      return {
        mainnet: mainnetBlock,
        testnet: testnetBlock,
      };
    } catch (error) {
      this.logger.error('Error getting Dogecoin block status:', error);
      await this.blockchainStatusService.updateBlockchainStatus('doge', 'down');
      return null;
    }
  }
}
