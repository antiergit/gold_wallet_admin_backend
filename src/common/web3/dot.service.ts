import { Injectable, Logger } from '@nestjs/common';
import { ApiPromise, WsProvider } from '@polkadot/api';
import { EM } from 'src/constants';
import { BlockchainStatusService } from 'src/modules/blockchain-status/blockchain-status.service';

@Injectable()
export class PolkadotService {
  private apiMainnet: ApiPromise;
  private apiTestnet: ApiPromise;

  constructor(
    private readonly blockchainStatusService: BlockchainStatusService,
  ) {
    this.initializeApis();
  }

  private async initializeApis() {
    try {
      const providerMainnet = new WsProvider(EM.WEB3.DOT_FULLNODE);
      const providerTestnet = new WsProvider(EM.WEB3.DOT_PUBLICNODE);

      this.apiMainnet = await ApiPromise.create({ provider: providerMainnet });
      this.apiTestnet = await ApiPromise.create({ provider: providerTestnet });
    } catch (error) {
      Logger.error('Error initializing Polkadot API:', error);
    }
  }
  async smartContractINFO(contract_address: string) {
    try {
      const contract = await this.apiMainnet.tx.contracts.call(
        contract_address,
        0,
        '0x',
      );

      const contractResult = await contract.signAndSend('your_account');
      return contractResult;
    } catch (error) {
      Logger.error('Polkadot smartContractINFO error >>', error);
      return null;
    }
  }

  async getPolkadotBlock() {
    try {
      if (!this.apiMainnet || !this.apiTestnet) {
        throw new Error('Polkadot API is not initialized');
      }

      const [latestBlockMainnet, latestBlockTestnet] = await Promise.all([
        this.apiMainnet.rpc.chain.getHeader(),
        this.apiTestnet.rpc.chain.getHeader(),
      ]);

      // Ensure both block numbers are treated as BigInt
      if (
        BigInt(latestBlockMainnet.number.toNumber()) + 10n <
        BigInt(latestBlockTestnet.number.toNumber())
      ) {
        await this.blockchainStatusService.updateBlockchainStatus(
          'dot',
          'degraded',
        );
      } else {
        await this.blockchainStatusService.updateBlockchainStatus(
          'dot',
          'available',
        );
      }
      return {
        mainnet: latestBlockMainnet.number.toNumber(),
        testnet: latestBlockTestnet.number.toNumber(),
      };
    } catch (error) {
      await this.blockchainStatusService.updateBlockchainStatus('dot', 'down');

      Logger.error('Error fetching the latest block from Polkadot:', error);
      return null;
    }
  }
}
