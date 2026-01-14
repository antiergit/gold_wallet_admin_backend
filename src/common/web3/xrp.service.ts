// import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
// import { EM } from 'src/constants';
// import { Client } from 'xrpl';
// import { BlockchainStatusService } from 'src/modules/blockchain-status/blockchain-status.service';

// @Injectable()
// export class XrpService implements OnModuleInit {
//   private clientMainnet: Client;
//   private clientTestnet: Client;

//   constructor(
//     private readonly blockchainStatusService: BlockchainStatusService,
//   ) {
//     this.clientMainnet = new Client(EM.WEB3.XRP_FULLNODE);
//     this.clientTestnet = new Client(EM.WEB3.XRP_PUBLICNODE);
//   }

//   async onModuleInit() {
//     try {
//       await Promise.all([
//         this.clientMainnet.connect(),
//         this.clientTestnet.connect(),
//       ]);
//       Logger.log('Connected to XRP Mainnet and Testnet');
//     } catch (error) {
//       Logger.error('Error connecting to XRP networks:', error);
//     }
//   }

//   async getXrpAccountInfo(address: string) {
//     try {
//       const [accountInfoMainnet, accountInfoTestnet] = await Promise.all([
//         this.clientMainnet.request({
//           command: 'account_info',
//           account: address,
//         }),
//         this.clientTestnet.request({
//           command: 'account_info',
//           account: address,
//         }),
//       ]);

//       return {
//         mainnet: accountInfoMainnet,
//         testnet: accountInfoTestnet,
//       };
//     } catch (error) {
//       Logger.error('Error retrieving XRP account info:', error);
//       return { status: 'down', error: error.message };
//     }
//   }

//   async getLatestLedgerInfo() {
//     try {
//       const [ledgerInfoMainnet, ledgerInfoTestnet] = await Promise.all([
//         this.clientMainnet.request({
//           command: 'ledger',
//           ledger_index: 'validated',
//         }),
//         this.clientTestnet.request({
//           command: 'ledger',
//           ledger_index: 'validated',
//         }),
//       ]);

//       const mainnetIndex = BigInt(ledgerInfoMainnet.result.ledger_index);
//       const testnetIndex = BigInt(ledgerInfoTestnet.result.ledger_index);

//       if (mainnetIndex + 10n < testnetIndex) {
//         await this.blockchainStatusService.updateBlockchainStatus(
//           'xrp',
//           'degraded',
//         );
//       } else {
//         await this.blockchainStatusService.updateBlockchainStatus(
//           'xrp',
//           'available',
//         );
//       }

//       return {
//         mainnet: mainnetIndex.toString(),
//         testnet: testnetIndex.toString(),
//       };
//     } catch (error) {
//       Logger.error('Error retrieving latest XRP ledger:', error);
//       await this.blockchainStatusService.updateBlockchainStatus('xrp', 'down');
//       return null;
//     }
//   }
// }
