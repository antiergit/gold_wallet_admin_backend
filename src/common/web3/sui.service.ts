// import { Injectable, Logger } from '@nestjs/common';
// import axios, { AxiosInstance } from 'axios';
// import { EM } from 'src/constants';
// import { BlockchainStatusService } from 'src/modules/blockchain-status/blockchain-status.service';

// @Injectable()
// export class SuiService {
//   private readonly logger = new Logger(SuiService.name);
//   private mainnetClient: AxiosInstance;
//   private testnetClient: AxiosInstance;

//   constructor(
//     private readonly blockchainStatusService: BlockchainStatusService,
//   ) {
//     this.mainnetClient = axios.create({
//       baseURL: EM.WEB3.SUI_FULLNODE,
//       headers: { 'Content-Type': 'application/json' },
//     });

//     this.testnetClient = axios.create({
//       baseURL: EM.WEB3.SUI_FULLNODE,
//       headers: { 'Content-Type': 'application/json' },
//     });
//   }

//   private async rpcCall(
//     client: AxiosInstance,
//     method: string,
//     params: any[] = [],
//   ): Promise<any> {
//     try {
//       const response = await client.post('', {
//         jsonrpc: '2.0',
//         id: 1,
//         method,
//         params,
//       });
//       return response.data.result;
//     } catch (error) {
//       this.logger.error(`RPC call error: ${method}`, error);
//       throw error;
//     }
//   }

//   async getAllBalances(ownerAddress: string) {
//     try {
//       const balances = await this.rpcCall(
//         this.mainnetClient,
//         'suix_getAllBalances',
//         [ownerAddress],
//       );
//       return balances;
//     } catch (error) {
//       this.logger.error('Error fetching balances:', error);
//       return null;
//     }
//   }

//   async getSuiBlockStatus() {
//     try {
//       const [mainnetBlock, testnetBlock] = await Promise.all([
//         this.rpcCall(
//           this.mainnetClient,
//           'sui_getLatestCheckpointSequenceNumber',
//         ),
//         this.rpcCall(
//           this.testnetClient,
//           'sui_getLatestCheckpointSequenceNumber',
//         ),
//       ]);

//       if (BigInt(mainnetBlock) + 10n < BigInt(testnetBlock)) {
//         await this.blockchainStatusService.updateBlockchainStatus(
//           'sui',
//           'degraded',
//         );
//       } else {
//         await this.blockchainStatusService.updateBlockchainStatus(
//           'sui',
//           'available',
//         );
//       }

//       return {
//         mainnet: mainnetBlock,
//         testnet: testnetBlock,
//       };
//     } catch (error) {
//       this.logger.error('Error fetching Sui block status:', error);
//       await this.blockchainStatusService.updateBlockchainStatus('sui', 'down');
//       return null;
//     }
//   }
// }
