import { BadRequestException, Injectable, Logger } from '@nestjs/common';
import axios from 'axios';
import { DEFAULT_CMC_HEADERS, EM, MESSAGES } from 'src/constants';

@Injectable()
export class CmcService {
  async getCryptoQuotes(
    priceSourceSlug: number,
    fiatCurrency: string,
  ): Promise<any> {
    try {
      const result = await axios.get(
        `${EM.CMC_API_ENDPOINT}/v2/cryptocurrency/quotes/latest?id=${priceSourceSlug}&convert=${fiatCurrency}`,
        { headers: DEFAULT_CMC_HEADERS },
      );

      if (result && result.status !== 200) {
        throw new BadRequestException(MESSAGES.ERROR.CMC_ERROR);
      }

      const {
        data: { data },
      } = result;

      return data[priceSourceSlug];
    } catch (error) {
      Logger.error('Error in getCryptoQuotes:', error);
      return false;
    }
  }
  async getTokenInfo(contractAddress: string): Promise<any> {
    try {
      const result = await axios.get(
        `${EM.CMC_API_ENDPOINT}/v2/cryptocurrency/info?address=${contractAddress}`,
        { headers: DEFAULT_CMC_HEADERS },
      );

      if (result && result.status !== 200) {
        throw new BadRequestException(MESSAGES.ERROR.CMC_ERROR);
      }

      const {
        data: { data },
      } = result;

      return Object.values(data);
    } catch (error) {
      Logger.error('Error in getTokenInfo:', error);
      return false;
    }
  }

  async getKeyHits(): Promise<any> {
    try {
      const result = await axios.get(`${EM.CMC_API_ENDPOINT}/v1/key/info`, {
        headers: DEFAULT_CMC_HEADERS,
      });

      if (result && result.status !== 200) {
        throw new BadRequestException(MESSAGES.ERROR.CMC_ERROR);
      }

      const {
        data: { data },
      } = result;

      return data;
    } catch (error) {
      Logger.error('Error in getKeyHits:', error);
      return false;
    }
  }
}
