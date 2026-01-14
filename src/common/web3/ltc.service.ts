import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import axios from 'axios';
import { EM } from 'src/constants';
import { BlockchainStatusService } from 'src/modules/blockchain-status/blockchain-status.service';

@Injectable()
export class LitecoinService implements OnModuleInit {
  private readonly LTC_MAINNET_URL = EM.WEB3.LTC_API_URL;
  private readonly LTC_TESTNET_URL = 'https://chain.instanodes.io/ltc-test/api';
  private readonly LTC_API_KEY = EM.WEB3.LTC_API_KEY;

  constructor(
    private readonly blockchainStatusService: BlockchainStatusService,
  ) {}

  onModuleInit() {}

  private async getBlockHeightFromUrl(url: string): Promise<bigint | null> {
    try {
      const response = await axios.get(`${url}/blocks/latest`, {
        headers: {
          'x-api-key': this.LTC_API_KEY,
        },
      });

      if (!response.headers['content-type']?.includes('application/json')) {
        throw new Error(`Invalid JSON response from ${url}`);
      }

      return BigInt(response.data.height);
    } catch (error: any) {
      Logger.error(`Error fetching block from ${url}: ${error.message}`);
      return null;
    }
  }

  async getLatestLitecoinBlock(): Promise<bigint | null> {
    try {
      const [mainnetHeight, testnetHeight] = await Promise.all([
        this.getBlockHeightFromUrl(this.LTC_MAINNET_URL),
        this.getBlockHeightFromUrl(this.LTC_MAINNET_URL),
      ]);

      if (mainnetHeight === null || testnetHeight === null) {
        await this.blockchainStatusService.updateBlockchainStatus(
          'ltc',
          'down',
        );
        return null;
      }

      if (mainnetHeight !== testnetHeight) {
        await this.blockchainStatusService.updateBlockchainStatus(
          'ltc',
          'degraded',
        );
      } else {
        await this.blockchainStatusService.updateBlockchainStatus(
          'ltc',
          'available',
        );
      }

      return mainnetHeight;
    } catch (error: any) {
      await this.blockchainStatusService.updateBlockchainStatus('ltc', 'down');
      Logger.error(
        `Unexpected error in getLatestLitecoinBlock: ${error.message}`,
      );
      return null;
    }
  }
}
