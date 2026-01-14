// import { Injectable, Logger } from '@nestjs/common';
// import axios, { AxiosInstance } from 'axios';
// import { EM } from 'src/constants';
// import { BlockchainStatusService } from 'src/modules/blockchain-status/blockchain-status.service';

// @Injectable()
// export class KaspaService {
//   private readonly logger = new Logger(KaspaService.name);
//   private mainnetClient: AxiosInstance;
//   private testnetClient: AxiosInstance;

//   constructor(
//     private readonly blockchainStatusService: BlockchainStatusService,
//   ) {
//     this.mainnetClient = axios.create({
//       baseURL: EM.WEB3.KASPA_NODE,
//       headers: {
//         'X-API-Key': EM.WEB3.KASPA_NODE_KEY,
//         'Content-Type': 'application/json',
//       },
//     });

//     this.testnetClient = axios.create({
//       baseURL: EM.WEB3.KASPA_NODE,
//       headers: {
//         'X-API-Key': EM.WEB3.KASPA_NODE_KEY,
//         'Content-Type': 'application/json',
//       },
//     });
//   }

//   async getKaspaBlockStatus() {
//     try {
//       this.logger.log('Requesting Kaspa block status...');
//       const [mainnetResponse, testnetResponse] = await Promise.all([
//         this.mainnetClient.get('/block/latest'),
//         this.testnetClient.get('/block/latest'),
//       ]);
//       const mainnetBlock = mainnetResponse.data?.height;
//       const testnetBlock = testnetResponse.data?.height;

//       if (mainnetBlock === undefined || testnetBlock === undefined) {
//         throw new Error('Block height missing in response');
//       }

//       if (BigInt(mainnetBlock) + 10n < BigInt(testnetBlock)) {
//         await this.blockchainStatusService.updateBlockchainStatus(
//           'kaspa',
//           'degraded',
//         );
//       } else {
//         await this.blockchainStatusService.updateBlockchainStatus(
//           'kaspa',
//           'available',
//         );
//       }

//       return {
//         mainnet: mainnetBlock,
//         testnet: testnetBlock,
//       };
//     } catch (error) {
//       this.logger.error(
//         'Error fetching Kaspa block status from Instanodes:',
//         error,
//       );
//       await this.blockchainStatusService.updateBlockchainStatus(
//         'kaspa',
//         'down',
//       );
//       return null;
//     }
//   }
// }
