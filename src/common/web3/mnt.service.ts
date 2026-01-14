// import { Injectable, Logger } from '@nestjs/common';
// import Web3 from 'web3';
// import { ERC20_ABI } from '../databases/token-config/tokenStandard.config';
// import { BlockchainStatusService } from 'src/modules/blockchain-status/blockchain-status.service';
// import { EM } from 'src/constants';

// @Injectable()
// export class MantleService {
//   private readonly logger = new Logger(MantleService.name);
//   private web3Mainnet: Web3;
//   private web3Testnet: Web3;
//   private ERC20_ABI: any = ERC20_ABI;

//   constructor(
//     private readonly blockchainStatusService: BlockchainStatusService,
//   ) {
//     this.web3Mainnet = new Web3(
//       new Web3.providers.HttpProvider(EM.WEB3.MNT_FULLNODE),
//     );
//     this.web3Testnet = new Web3(
//       new Web3.providers.HttpProvider('https://mantle-rpc.publicnode.com'),
//     );
//   }

//   async smartContractINFO(contractAddress: string) {
//     try {
//       const contract = new this.web3Mainnet.eth.Contract(
//         this.ERC20_ABI,
//         contractAddress,
//       );

//       const coin_name = await contract.methods.name().call();
//       const coin_symbol = await contract.methods.symbol().call();
//       const decimals = await contract.methods.decimals().call();

//       const data: any = {
//         coin_name,
//         coin_symbol,
//         coin_image: '',
//         price_source_slug: 'price_source_slug',
//         decimals,
//       };

//       return data;
//     } catch (error: any) {
//       this.logger.error(`MantleService smartContractINFO error:`, error);
//       return null;
//     }
//   }

//   async getMantleBlockStatus() {
//     try {
//       const [latestBlockMainnet, latestBlockTestnet] = await Promise.all([
//         this.web3Mainnet.eth.getBlock('latest'),
//         this.web3Testnet.eth.getBlock('latest'),
//       ]);

//       if (
//         BigInt(latestBlockMainnet.number) + 10n <
//         BigInt(latestBlockTestnet.number)
//       ) {
//         await this.blockchainStatusService.updateBlockchainStatus(
//           'mnt',
//           'degraded',
//         );
//       } else {
//         await this.blockchainStatusService.updateBlockchainStatus(
//           'mnt',
//           'available',
//         );
//       }

//       return {
//         mainnet: latestBlockMainnet.number,
//         testnet: latestBlockTestnet.number,
//       };
//     } catch (error) {
//       this.logger.error('Error fetching the latest block from Mantle:', error);
//       await this.blockchainStatusService.updateBlockchainStatus('mnt', 'down');
//       return null;
//     }
//   }
// }
