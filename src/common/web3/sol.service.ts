import { Injectable, Logger } from '@nestjs/common';
import { PublicKey, Connection } from '@solana/web3.js';
import { fetchDigitalAsset } from '@metaplex-foundation/mpl-token-metadata';
import { createUmi } from '@metaplex-foundation/umi-bundle-defaults';
import { publicKey } from '@metaplex-foundation/umi';
import { EM } from 'src/constants';
import { BlockchainStatusService } from 'src/modules/blockchain-status/blockchain-status.service';

@Injectable()
export class SolanaService {
  private solConnectionMainnet: Connection;
  private solConnectionTestnet: Connection;

  constructor(
    private readonly blockchainStatusService: BlockchainStatusService,
  ) {
    this.solConnectionMainnet = this.createSolanaConnection(
      EM.WEB3.SOL_FULLNODE,
    );
    this.solConnectionTestnet = this.createSolanaConnection(
      EM.WEB3.SOL_PUBLICNODE,
    );
  }

  private createSolanaConnection(url: string): Connection {
    return new Connection(url);
  }

  async smartContractINFO(contractAddress: string) {
    try {
      const umi = createUmi(EM.WEB3.SOL_FULLNODE).use(mplTokenMetadata());
      const myPublicKey = publicKey(contractAddress);

      const asset = await fetchDigitalAsset(umi, myPublicKey);
      if (!asset?.metadata) {
        return null;
      }

      const tokenData = {
        coin_name: asset.metadata.name,
        coin_symbol: asset.metadata.symbol,
        decimals: asset.mint?.decimals,
      };

      return tokenData;
    } catch (error) {
      Logger.error('Error fetching smart contract info: ', error);
      return null;
    }
  }

  async getSolanaBlock() {
    try {
      const [mainnetBlock, testnetBlock] = await Promise.all([
        this.fetchBlockData(this.solConnectionMainnet),
        this.fetchBlockData(this.solConnectionTestnet),
      ]);

      const mainnetSlot = BigInt(mainnetBlock.slot);
      const testnetSlot = BigInt(testnetBlock.slot);

      if (mainnetSlot + 10n < testnetSlot) {
        await this.blockchainStatusService.updateBlockchainStatus(
          'sol',
          'degraded',
        );
      } else {
        await this.blockchainStatusService.updateBlockchainStatus(
          'sol',
          'available',
        );
      }

      return {
        mainnet: mainnetBlock,
        testnet: testnetBlock,
      };
    } catch (error) {
      Logger.error('Error fetching Solana block data:', error);
      await this.blockchainStatusService.updateBlockchainStatus('sol', 'down');
      return { status: 'down', error: error.message };
    }
  }

  private async fetchBlockData(connection: Connection) {
    try {
      const [latestSlot, epochInfo] = await Promise.all([
        connection.getSlot(),
        connection.getEpochInfo(),
      ]);

      const blockTime = await connection.getBlockTime(latestSlot);
      return {
        slot: latestSlot,
        blockTime: blockTime
          ? new Date(blockTime * 1000).toISOString()
          : 'Unknown',
        epoch: epochInfo,
      };
    } catch (error) {
      Logger.error('Error fetching block data from connection:', error);
      return { slot: 0, blockTime: 'Unknown', epoch: {} };
    }
  }

  async getSolanaBalance(walletAddress: string): Promise<number | null> {
    try {
      const balanceInLamports = await this.solConnectionMainnet.getBalance(
        new PublicKey(walletAddress),
      );
      return balanceInLamports / 1_000_000_000;
    } catch (error) {
      Logger.error('Error fetching Solana balance: ', error);
      return null;
    }
  }
}

function mplTokenMetadata(): import('@metaplex-foundation/umi').UmiPlugin {
  throw new Error('Function not implemented.');
}
