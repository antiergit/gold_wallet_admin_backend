import { Injectable, OnModuleInit } from '@nestjs/common';
import axios, { AxiosInstance } from 'axios';
// import zookeeper from '../common/zookeeper.helper';
import { EM } from 'src/constants';
import { BlockchainStatusService } from 'src/modules/blockchain-status/blockchain-status.service';

@Injectable()
export class BtcService implements OnModuleInit {
  private axiosClient: AxiosInstance;
  private clientUrl = EM.WEB3.BTC_FULLNODE;
  private clientAPIKEY = EM.WEB3.BTC_NOWNODE_API_KEY;

  constructor(
    private readonly blockchainStatusService: BlockchainStatusService,
  ) {
    this.axiosClient = axios.create({
      baseURL: this.clientUrl, // Already includes API key
      headers: {
        'Content-Type': 'application/json',
      },
    });
  }

  onModuleInit() {}

  async getNodeInfo() {
    const response = await this.axiosClient.get('/');
    return response.data;
  }

  async getBTCBlock() {
    try {
      const response = await axios.get(
        `https://chain.instanodes.io/btc-bbk/api/latestblock?apikey=${this.clientAPIKEY}`,
      );

      const response2 = await this.publicLatestBlock();
      // const response = await this.axiosClient.get('/');
      if (!response.data?.backend?.blocks)
        throw new Error('Not getting blocks');
      // Ensure both block numbers are treated as BigInt
      if (BigInt(response.data.backend.blocks) !== response2) {
        await this.blockchainStatusService.updateBlockchainStatus(
          'btc',
          'degraded',
        );
      } else {
        await this.blockchainStatusService.updateBlockchainStatus(
          'btc',
          'available',
        );
      }
      return response.data.backend.blocks;
    } catch (error) {
      await this.blockchainStatusService.updateBlockchainStatus('btc', 'down');
      console.error('Error fetching BTC latest block:', error);
      return null;
    }
  }

  async publicLatestBlock(retryCount = 3, delay = 5000) {
    const url = 'https://api.blockcypher.com/v1/btc/main';
    for (let i = 0; i < retryCount; i++) {
      try {
        const response = await axios.get(url);
        return response.data.height;
      } catch (error: any) {
        if (error.response?.status === 429) {
          console.warn(`Rate limited! Retrying in ${delay / 1000} seconds...`);
          await new Promise((res) => setTimeout(res, delay));
        } else {
          console.error('Error fetching BTC latest block:', error.message);
          throw new Error(error.message);
        }
      }
    }

    throw new Error('Max retries reached. Could not fetch BTC latest block.');
  }
}
