import { Inject, Logger } from '@nestjs/common';  
import { ParamsRequestDtoForGet } from 'src/common/common.dto';
import Coins from 'src/common/databases/mysql/entities/coins.entity';
import {
  COIN_MARKETS_REPOSITORY,
  COIN_REPOSITORY,
  FIAT_CURRENCY_REPOSITORY,
  KAFKA_EVENT_TYPES,
  KAFKA_TOPICS,
  MESSAGES,
  REDIS_TABLE,
  SETTINGS_REPOSITORY,
  STATUS,
} from 'src/constants';
import {
  AddNewTokenDto,
  DeleteTokenDto,
  SearchTokenDto,
  TokenListingFilterDto,
  UpdateCoinMarketsInterface,
} from './token-listing.dto';
import { Op } from 'sequelize';
import { throwError } from 'src/helpers/responseHandler';
import { RedisService } from 'src/helpers/redis.service';
import FiatCurrency from 'src/common/databases/mysql/entities/fiat_currency.entity';
import CoinsMarkets from 'src/common/databases/mysql/entities/coins_markets.entity';
import { S3Service } from 'src/common/s3/s3.service';
import { CmcService } from 'src/helpers/cmc.service';
import { coinZoneService } from 'src/helpers/coinZone.service';
import { BscService } from 'src/common/web3/bsc.service';
import { EthService } from 'src/common/web3/eth.service';
import { PolService } from 'src/common/web3/pol.service';
import { AvaxService } from 'src/common/web3/avax.service';
import { TronService } from 'src/common/web3/tron.service';
import { COIN_FAMILY } from 'src/constants';
import Settings from 'src/common/databases/mysql/entities/settings.entity';
import { KafkaService } from 'src/common/kafka/kafka.service';
import { SolanaService } from 'src/common/web3/sol.service';
import { CeloService } from 'src/common/web3/celo.service';
import { BaseService } from 'src/common/web3/base.service';
import { ArbitrumService } from 'src/common/web3/arb.service';
import { CronosService } from 'src/common/web3/cro.service';

export class TokenListingService {
  constructor(
    @Inject(COIN_REPOSITORY) private readonly coinsRepository: typeof Coins,
    @Inject(SETTINGS_REPOSITORY)
    private readonly settingsRepository: typeof Settings,
    @Inject(FIAT_CURRENCY_REPOSITORY)
    private readonly fiatCurrencyRepository: typeof FiatCurrency,
    @Inject(COIN_MARKETS_REPOSITORY)
    private readonly coinMarketsRepository: typeof CoinsMarkets,
    private redis: RedisService,
    private s3Service: S3Service,
    private cmcService: CmcService,
    private coinZoneService: coinZoneService,
    private bscService: BscService,
    private ethService: EthService,
    private tronService: TronService,
    private polService: PolService,
    private avaxService: AvaxService,
    private solService: SolanaService,
    private celoService: CeloService,
    private baseService: BaseService,
    private croService: CronosService,
    private arbService: ArbitrumService,
    private kafkaService: KafkaService,
  ) {}

  async tokenList(
    params: ParamsRequestDtoForGet,
    body: TokenListingFilterDto,
  ): Promise<{ list: Coins[]; totalCount: number }> {
    const { page, limit } = params;
    const { search, network, sortDirection, isToken } = body;
    const validatedPage = Math.max(page, 1);
    const validatedLimit = Math.max(limit, 1);
    const offSet = (validatedPage - 1) * validatedLimit;

    const where: Record<string, any> = {
      coin_status: STATUS.COMMON_STATUS.TRUE,
      added_by: STATUS.TOKEN_MANGED_BY.ADMIN,
      ...this.buildNetworkFilter(network),
      ...this.buildSearchFilter(search),
    };

    // Handle tokenListingType === 'default'
    if (isToken == STATUS.COMMON_STATUS.TRUE) {
      where.is_token = isToken;
      where.is_default = STATUS.COMMON_STATUS.FALSE; 
      where.token_type = { [Op.notIn]: Object.values(STATUS.NFT_TYPE) };
    } else {
      where.is_default = STATUS.COMMON_STATUS.TRUE;
    }

    const { rows: Tokens, count } = await this.coinsRepository.findAndCountAll({
      attributes: ['coin_id', 'coin_symbol', 'coin_name', 'coin_image', 'coin_family', 'token_type', 'token_address', 'added_by', 'created_at'],
      where,
      limit: validatedLimit,
      offset: offSet,
      order: [['created_at', sortDirection || 'DESC']],
      distinct: true,
      raw: true,
    });

    return { list: Tokens, totalCount: count };
  }

  async addNewToken(body: AddNewTokenDto): Promise<void> {
    const {
      contractAddress: contactAddress,
      network,
      tokenSymbol,
      tokenName,
      tokenIcon,
      decimals,
      cmc_id,
      is_default
    } = body;
    const tokenStandard = await this.getTokenStandardByNetwork(network);
    // const priceSource = await this.getSetting(REDIS_TABLE.PRICE_SOURCE);
    const isTokenExists = await this.isTokenExists(network, contactAddress);

    if (isTokenExists) {
      await this.coinsRepository.update(
        {
          coin_status: STATUS.COMMON_STATUS.TRUE,
          added_by: STATUS.TOKEN_MANGED_BY.ADMIN,
          coin_image: tokenIcon,
          is_default: is_default,
        },
        {
          where: {
            token_address: contactAddress,
          },
        },
      );
      throwError(MESSAGES.TOKENS.TOKEN_DUPLICATE);
    }
    const newToken = await this.coinsRepository.create({
      token_address: contactAddress,
      coin_family: network,
      coin_symbol: tokenSymbol,
      coin_name: tokenName,
      cmc_id: cmc_id,
      decimals: decimals,
      coin_image: tokenIcon,
      token_type: tokenStandard ? tokenStandard.toLowerCase() : null,
      is_token: +STATUS.BOOLEAN.TRUE,
      is_on_cmc: +STATUS.BOOLEAN.TRUE,
      is_default: is_default,
      coin_status: STATUS.COMMON_STATUS.TRUE,
      added_by: STATUS.TOKEN_MANGED_BY.ADMIN,
      for_swap: STATUS.COMMON_STATUS.TRUE,
    });
    if (newToken) {
      await Promise.all([
        this.activeCoinData(),
        this.getDefaultWalletCoins(),
        // this.priceSourceCoinsList(),
      ]);
    }

    await this.handleFiatCurrencyUpdate(tokenSymbol, tokenName, network,cmc_id, newToken.coin_id);

    const blockchainNetwork: string = await this.getSetting(
      REDIS_TABLE.BLOCKCHAIN_NETWORK,
    );

    if (blockchainNetwork == 'mainnet') {
      this.cmcFetchTokenPrice(cmc_id,network);
    }
    await Promise.all([
      this.coinFamilyTokenStandard()
    ]);
  }

  private async handleFiatCurrencyUpdate(
    tokenSymbol: string,
    tokenName: string,
    network: number,
    cmc_id: number,
    coin_id: number,
  ) {
    const fiatCurrencyList = await this.getFiatCurrencyList();
    for (const fiatCurrency of fiatCurrencyList) {
      await this.UpdateCoinMarketPrice({
        coin_id: coin_id,
        coin_name: tokenName,
        coin_symbol: tokenSymbol,
        coin_family: network,
        cmc_id: cmc_id,
        fiat_currency: fiatCurrency.currency_code.toLowerCase(),
        current_price: 0,
        market_cap_rank: 0,
        circulating_supply: 0,
        total_supply: 0,
        price_change_24h: 0,
        price_change_percentage_24h: 0,
        price_change_percentage_7d: 0,
        price_change_percentage_30d: 0,
        market_cap: 0,
        high_24h: 0,
        low_24h: 0,
        volume_24h: 0,
        price_source: 'coinzone',
      });
    }
  }

  async cmcFetchTokenPrice(cmc_id: number,network:number) {
    const fiatCurrencyList = await this.getFiatCurrencyList();
    const fiatCurrencyArray = fiatCurrencyList.map((fiatCurrency: any) =>
      fiatCurrency.currency_code.toLowerCase(),
    );
    const checkCmcStatus = await this.checkCmcStatus();
    if (!checkCmcStatus) {
      Logger.log(`No cmcStatus found, skipping token price fetching...`);
      return;
    }

    for (const fiatCurrency of fiatCurrencyArray) {
      const quotes = checkCmcStatus
        ? await this.cmcService.getCryptoQuotes(cmc_id, fiatCurrency)
        : await this.coinZoneService.getCryptoQuotes(
            cmc_id,
            fiatCurrency,
          );

      if (!quotes) {
        Logger.log(`No quotes found for ${fiatCurrency}, skipping...`);
        continue;
      }
      await this.updateCoinMarketPrices(quotes, cmc_id, fiatCurrency,network);
    }
  }
  private async updateCoinMarketPrices(
    quotes: any,
    cmc_id: number,
    fiatCurrency: string,
    network:number
  ) {
    for (const coinId in quotes.quote) {
      const coinData = quotes.quote[coinId];
      await this.UpdateCoinMarketPrice({
        coin_id: parseInt(coinId),
        coin_name: quotes.name,
        coin_symbol: quotes.symbol,
        coin_family: network, //quotes.platform.coin_family,
        cmc_id: cmc_id,
        fiat_currency: fiatCurrency,
        current_price: coinData.price || 0,
        market_cap_rank: coinData.market_cap_rank || 0,
        circulating_supply: coinData.circulating_supply || 0,
        total_supply: coinData.total_supply || 0,
        price_change_24h: coinData.volume_change_24h || 0,
        price_change_percentage_24h: coinData.percent_change_24h || 0,
        price_change_percentage_7d: coinData.percent_change_7d || 0,
        price_change_percentage_30d: coinData.percent_change_30d || 0,
        market_cap: coinData.market_cap || 0,
        high_24h: 0,
        low_24h: 0,
        volume_24h: coinData.volume_24h || 0,
        price_source: 'cmc',
      });
    }
  }

  async UpdateCoinMarketPrice(
    data: UpdateCoinMarketsInterface,
  ): Promise<boolean> {
    const {
      coin_id,
      coin_name,
      coin_symbol,
      coin_family,
      cmc_id,
      fiat_currency,
      current_price,
      market_cap_rank,
      circulating_supply,
      total_supply,
      price_change_24h,
      price_change_percentage_24h,
      market_cap,
      volume_24h,
      price_source,
    } = data;
    const checkOldPrice: number = await this.coinMarketsRepository.count({
      where: {
        cmc_id: cmc_id,
        fiat_type: fiat_currency,
      },
    });

    if (checkOldPrice === 0) {
      await this.coinMarketsRepository.create({
        coin_symbol,
        coin_name,
        coin_id: coin_id,
        coin_family: coin_family,
        cmc_id: cmc_id,
        fiat_type: fiat_currency,
        value: current_price,
        rank: market_cap_rank,
        circulating: circulating_supply,
        total_supply,
        price_change_24h,
        price_change_percentage_24h,
        market_cap,
        volume_24h,
        latest_price: current_price,
      });
    } else {
      await this.coinMarketsRepository.update(
        {
          value: current_price,
          rank: market_cap_rank,
          circulating: circulating_supply,
          total_supply,
          price_change_24h,
          price_change_percentage_24h,
          market_cap,
          volume_24h, 
          latest_price: price_source,
        },
        {
          where: {
            cmc_id: cmc_id,
            fiat_type: fiat_currency,
          },
        },
      );
    }

    return true;
  }

  async searchToken(body: SearchTokenDto) {
    const { network, contractAddress } = body;
    let tokenDetails: any = await this.getParticularToken(
      network,
      contractAddress,
    );
    if (tokenDetails) {
      return tokenDetails;
    }
    tokenDetails = await this.getTokenByWeb3(network, contractAddress);
    if (tokenDetails == null || tokenDetails == undefined || !tokenDetails)
      throwError(MESSAGES.TOKENS.INVALID_TOKEN);
    const decimalsValue = BigInt(10) ** BigInt(tokenDetails.decimals); 
    tokenDetails = {
      ...tokenDetails,
      decimals: decimalsValue.toString(),
    };
    const blockchainNetwork = await this.getSetting('blockchain_network');
    console.log(blockchainNetwork ,'blockchainNetwork');
    if (blockchainNetwork == 'mainnet') {
      const cmcTokenDetail = await this.checkCmcStatus();
      console.log(cmcTokenDetail ,'cmcTokenDetail');
      try {
        let data = cmcTokenDetail
          ? await this.cmcService.getTokenInfo(contractAddress)
          : await this.coinZoneService.getTokenInfo(contractAddress);
        if (data && data[0]) {
          tokenDetails.coin_website = data[0].urls.website?.[0];
          tokenDetails.coin_image = await this.updateCmcImageUrl(data[0]?.logo);
          tokenDetails.cmc_id = data[0].id;
        }
      } catch (fetchError) {
        console.error('Error fetching token info:', fetchError.message);
        tokenDetails.coin_website = null;
        tokenDetails.coin_image = null;
        tokenDetails.cmc_id = null;
      }
    }
    tokenDetails.contract_address = contractAddress;

    return tokenDetails;
  }

  async getTokenByWeb3(NETWORKS: number, contractAddress: string) {
    let tokenDetails: any;
    switch (NETWORKS) {
      case COIN_FAMILY.BNB: 
        tokenDetails = await this.bscService.smartContractINFO(contractAddress);
        break;
      case COIN_FAMILY.ETH:
        tokenDetails = await this.ethService.smartContractINFO(contractAddress);
        break;
      case COIN_FAMILY.TRX:
        tokenDetails =
          await this.tronService.smartContractINFO(contractAddress);
        break;
      case COIN_FAMILY.SOL:
        tokenDetails = await this.solService.smartContractINFO(contractAddress);
        break;
      case COIN_FAMILY.POL:
        tokenDetails = await this.polService.smartContractINFO(contractAddress);
        break;
      case COIN_FAMILY.AVAX:
        tokenDetails =
          await this.avaxService.smartContractINFO(contractAddress);
        break;
      case COIN_FAMILY.CELO:
        tokenDetails = await this.celoService.smartContractINFO(contractAddress);
        break;
      case COIN_FAMILY.ARB:
        tokenDetails = await this.arbService.smartContractINFO(contractAddress);
        break;
      case COIN_FAMILY.BASE:
        tokenDetails = await this.baseService.smartContractINFO(contractAddress);
        break;
      case COIN_FAMILY.CRO:
        tokenDetails = await this.croService.smartContractINFO(contractAddress);
        break;
      default:
        tokenDetails = null;
        break;
    }
    return tokenDetails;
  }

  async uploadImage(data: any): Promise<any> {
    const { files } = data;
    const images = Object.create({});
    const front = await this.s3Service.uploadFileToS3Bucket(
      files.image[0],
      'coin_images',
    );
    images.image = front.Location;
    return front.Location;
  }

  async updateCmcImageUrl(imageUrl: string) {
    if (imageUrl.includes('img/coins/16x16/')) {
      imageUrl = imageUrl.replace('16x16', '200x200');
    } else if (imageUrl.includes('img/coins/32x32/')) {
      imageUrl = imageUrl.replace('32x32', '200x200');
    } else if (imageUrl.includes('img/coins/64x64/')) {
      imageUrl = imageUrl.replace('64x64', '200x200');
    } else if (imageUrl.includes('img/coins/128x128/')) {
      imageUrl = imageUrl.replace('128x128', '200x200');
    } else {
      return null;
    }

    return imageUrl;
  }

  async getAllChains(): Promise<Coins[]> {
    return await this.coinsRepository.findAll({
      attributes: [
        'coin_id',
        'coin_family',
        'coin_name',
        'coin_image',
        'cmc_id',
      ],
      where: {
        is_token: 0,
        coin_status:STATUS.COMMON_STATUS.TRUE
      },
      order: [['coin_name', 'ASC']],
    });
  }

  async priceSourceCoins(priceSource: string): Promise<Coins[]> {
    return await this.coinsRepository.findAll({
      attributes: ['price_source_slug'],
      where: {
        coin_status: STATUS.COMMON_STATUS.TRUE ,//STATUS.TOKEN_STATUS.ACTIVE,
        // price_source: priceSource,
        // price_source_slug: {
        //   [Op.ne]: 'null',
        // },
      },
    });
  }

  async getActiveCoins() {
    return await this.coinsRepository.findAll({
      where: { coin_status: STATUS.COMMON_STATUS.TRUE}
    });
  }

  async getParticularToken(coinFamily: number, contractAddress: string) {
    return await this.coinsRepository.findOne({
      where: {
        coin_family: coinFamily,
        token_address: contractAddress,
      },
    });
  }
  async getSettings() {
    return await this.settingsRepository.findAll({
      attributes: ['title', 'value'],
    });
  }

  async getFiatCurrency() {
    return await this.fiatCurrencyRepository.findAll({
      where: { status: STATUS.COMMON_STATUS.TRUE },
    });
  }

  async defaultWalletCoin(coinFamily: number) {
    return await this.coinsRepository.findAll({
      where: {
        is_default: +STATUS.BOOLEAN.TRUE,
        coin_status: STATUS.COMMON_STATUS.TRUE,//STATUS.TOKEN_STATUS.ACTIVE,
        coin_family: coinFamily,
      },
    });
  }

  async getCoinFamilyTokenList(coinFamily: string, tokenStandard: string) {
    return await this.coinsRepository.findAll({
      where: {
        coin_status: STATUS.COMMON_STATUS.TRUE ,//STATUS.TOKEN_STATUS.ACTIVE,
        is_token: STATUS.BOOLEAN.TRUE,
        coin_family: coinFamily,
        token_type: tokenStandard,
      },
    });
  }

  async deleteToken(data: DeleteTokenDto): Promise<void> {
    const { coinIds, requestType, isToken } = data;
    if (requestType === 'ALL') {
      const coins = await this.coinsRepository.findAll({
        where: {
          is_token: isToken !== undefined ? isToken : 1,
          coin_status: STATUS.COMMON_STATUS.TRUE, //STATUS.TOKEN_STATUS.ACTIVE,
          added_by: STATUS.TOKEN_MANGED_BY.ADMIN,
        },
      });

      if (coins.length > 0) {
        const tokenIds = coins.map((coin) => (coin.coin_id));
        const messages = {
          tokenId: tokenIds,
          status: STATUS.COMMON_STATUS.FALSE
        }
        console.log("messages",messages);
        await this.kafkaService.publishEvent(KAFKA_TOPICS.TOKEN_DELETED, KAFKA_EVENT_TYPES.TOKEN.DELETED, messages);
      }
    }else{
    await this.coinsRepository.update(
      {
        coin_status: STATUS.COMMON_STATUS.FALSE // STATUS.TOKEN_STATUS.DELETED,
      },
      {
        where: {
          coin_id: { [Op.in]: coinIds },
        },
      },
    );
  }
  }

  async getTokenStandardByNetwork(
    coin_family: number,
  ): Promise<string> {
    switch (coin_family) {
      case COIN_FAMILY.BNB:
        return STATUS.TOKEN_STANDARD.BEP20;
      case COIN_FAMILY.ETH:
        return STATUS.TOKEN_STANDARD.ERC20;
      case COIN_FAMILY.TRX:
        return STATUS.TOKEN_STANDARD.TRC20;
      case COIN_FAMILY.SOL:
        return STATUS.TOKEN_STANDARD.SPL20;
      case COIN_FAMILY.POL:
        return STATUS.TOKEN_STANDARD.ERC20;
      case COIN_FAMILY.AVAX:
        return STATUS.TOKEN_STANDARD.ERC20;
      default:
        return STATUS.TOKEN_STANDARD.NONE;
    }
  }

  private async activeCoinData() {
    await this.redis.delete(REDIS_TABLE.ACTIVE_COIN_LIST);
    const getCoins = await this.getActiveCoins();
    await this.redis.set(
      REDIS_TABLE.ACTIVE_COIN_LIST,
      JSON.stringify(getCoins),
    );
  }

  private async settingData() {
    await this.redis.delete(REDIS_TABLE.SETTINGS);
    const getSettings = await this.getSettings();
    await this.redis.set(REDIS_TABLE.SETTINGS, JSON.stringify(getSettings));
  }

  private async findCurrencyData() {
    await this.redis.delete(REDIS_TABLE.FIAT_CURRENCY_LIST);
    const getSettings = await this.getFiatCurrency();
    await this.redis.set(
      REDIS_TABLE.FIAT_CURRENCY_LIST,
      JSON.stringify(getSettings),
    );
  }

  private async defaultWalletCoins() {
    await this.redis.delete(REDIS_TABLE.DEFAULT_WALLET_COINS);
    const allCoinData = {};
    for (const coinFamily of Object.values(COIN_FAMILY)) {
      const coinData = await this.defaultWalletCoin(coinFamily);
      allCoinData[coinFamily] = coinData[0];
    }
    await this.redis.set(
      REDIS_TABLE.DEFAULT_WALLET_COINS,
      JSON.stringify(allCoinData),
    );
  }

  private async priceSourceCoinsList() {
    const priceSources = Object.values(STATUS.PRICE_SOURCES).filter(
      (source) => source !== STATUS.PRICE_SOURCES.NONE,
    );

    for (const priceSource of priceSources) {
      const coinsList = await this.priceSourceCoins(priceSource);

      if (coinsList && coinsList.length) {
        const cryptoIds = coinsList
          .map((coin: any) => coin?.price_source_slug)
          .filter(Boolean);

        if (cryptoIds.length) {
          this.redis.set(
            REDIS_TABLE.REDIS_PRICE_SOURCE_COINS_ID,
            // priceSource,
            JSON.stringify({ priceSource: priceSource, cryptoIds: cryptoIds }),
          );
        }
      }
    }
    return true;
  }

  private async coinFamilyTokenStandard() {
    const CoinFamilies: any = STATUS.NETWORK;
    const TokenStandards: any = STATUS.TOKEN_STANDARD;

    for (const coinFamily of Object.keys(CoinFamilies)) {
      const coin_family = CoinFamilies[coinFamily];
      if (coin_family != STATUS.NETWORK.NONE) {
        for (const Token_Standard of Object.keys(TokenStandards)) {
          const token_standard = TokenStandards[Token_Standard];

          const coinRedisSettingsKey: string = `${REDIS_TABLE.REDIS_TOKENS}_${coin_family}_${token_standard.toLowerCase()}`;
          await this.redis.delete(coinRedisSettingsKey);

          if (token_standard != STATUS.TOKEN_STANDARD.NONE) {
            const tokenList: any = await this.getCoinFamilyTokenList(
              coin_family,
              token_standard,
            );
            if (tokenList) {
              for await (const token of tokenList) {
                this.redis.set(
                  coinRedisSettingsKey,
                  // token.token_address,
                  JSON.stringify({
                    tokenAddress: token.token_address,
                    token: token,
                  }),
                );
              }
            }
          }
        }
      }
    }
  }

  private async isTokenExists(network: number, contactAddress: string) {
    let activeCoins = (await this.redis.get(
      REDIS_TABLE.ACTIVE_COIN_LIST,
    )) as any;
    if (!activeCoins) {
      await this.activeCoinData();
      activeCoins = await this.redis.get(REDIS_TABLE.ACTIVE_COIN_LIST);
    }
    activeCoins = JSON.parse(activeCoins);
    return await activeCoins.find((obj: any) => {
      return (
        obj.coin_family === network &&
        obj.token_address?.toLowerCase() === contactAddress?.toLowerCase()
      );
    });
  }
  private async getSetting(key: string) {
    let settings = (await this.redis.get(REDIS_TABLE.SETTINGS)) as any;
    if (!settings) {
      await this.settingData();
      settings = await this.redis.get(REDIS_TABLE.SETTINGS);
    }
    settings = JSON.parse(settings);
    const setting = settings.find((obj: any) => obj.title === key);
    return setting ? setting.value : null;
  }
  private async getFiatCurrencyList() {
    let fiatCurrencyList = (await this.redis.get(
      REDIS_TABLE.FIAT_CURRENCY_LIST,
    )) as any;
    if (!fiatCurrencyList) {
      await this.findCurrencyData();
      fiatCurrencyList = await this.redis.get(REDIS_TABLE.FIAT_CURRENCY_LIST);
    }
    fiatCurrencyList = JSON.parse(fiatCurrencyList);
    return fiatCurrencyList;
  }

  private async getDefaultWalletCoins() {
    let defaultWalletCoin = (await this.redis.get(
      REDIS_TABLE.DEFAULT_WALLET_COINS,
    )) as any;
    if (!defaultWalletCoin) {
      await this.defaultWalletCoins();
      defaultWalletCoin = await this.redis.get(
        REDIS_TABLE.DEFAULT_WALLET_COINS,
      );
    }
    defaultWalletCoin = JSON.parse(defaultWalletCoin);
    return defaultWalletCoin;
  }

  private buildNetworkFilter(network?: number | number[]) {
    if (!network) return {};
    if (Array.isArray(network)) {
      return { coin_family: { [Op.in]: network } };
    }
    return { coin_family: network };
  }

  private buildSearchFilter(search?: string) {
    if (!search) return {};
    return {
      [Op.or]: [
        {
          coin_name: {
            [Op.like]: `%${search}%`,
          },
        },
        {
          token_address: {
            [Op.like]: `%${search}%`,
          },
        },
        {
          coin_family: {
            [Op.like]: `%${search}%`,
          },
        },
        {
          token_type: {
            [Op.like]: `%${search}%`,
          },
        },
      ],
    };
  }

  async updateTokenStatus(coinIds: number[], status: number): Promise<void> {
    await this.coinsRepository.update({ coin_status: status }, { where: { coin_id: coinIds } });
  }

  async checkCmcStatus() {
    const priceSource = (await this.getSetting('price_source')).toLowerCase();
    const service =
      priceSource === 'cmc' ? this.cmcService : this.coinZoneService;
    const statusData = await service.getKeyHits();
    if (!statusData) {
      Logger.log('Error in fetching the key hits.');
      return false;
    }
    const { usage } = statusData;
    const currentMinuteLeft = usage.current_minute?.requests_left;
    const currentMonthLeft = usage.current_month?.credits_left;
    const isCmcEnable = (await this.getSetting('enable_cmc')) === 'yes';
    if (!isCmcEnable || currentMinuteLeft <= 0 || currentMonthLeft <= 0) {
      Logger.log('Service is not enabled or no remaining quota.');
      return false;
    }

    return true;
  }
}
