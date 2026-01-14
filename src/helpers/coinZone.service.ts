import { BadRequestException, Injectable, Logger } from '@nestjs/common';
import axios from 'axios';
import { DEFAULT_COINZONE_HEADERS, EM, MESSAGES } from 'src/constants';

@Injectable()
export class coinZoneService {
  async getCryptoQuotes(
    priceSourceSlug: number,
    fiatCurrency: string,
  ): Promise<any> {
    try {
      const result = await axios.get(
        `${EM.COINZONE_API_ENDPOINT}/v2/cryptocurrency/quotes/latest?id=${priceSourceSlug}&convert=${fiatCurrency}`,
        { headers: DEFAULT_COINZONE_HEADERS },
      );
      if (result && result.status !== 200) {
        throw new BadRequestException(MESSAGES.ERROR.COINZONE_ERROR);
      }

      const {
        data: { data },
      } = result;

      return data[priceSourceSlug];
    } catch (error) {
      Logger.error('Error in getCryptoQuotes', error);
      return false;
    }
  }

  async getTokenInfo(contractAddress: string): Promise<any> {
    try {
      const result = await axios.get(
        `${EM.COINZONE.BASE_URL}/v2/cryptocurrency/info?address=${contractAddress}`,
        { headers: DEFAULT_COINZONE_HEADERS },
      );
      console.log(result ,'result');
      if (result && result.status !== 200) {
        throw new BadRequestException(MESSAGES.ERROR.COINZONE_ERROR);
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
      const result = await axios.get(
        `${EM.COINZONE_API_ENDPOINT}key/info`,
        {
          headers: DEFAULT_COINZONE_HEADERS,
        },
      );

      if (result && result.status !== 200) {
        throw new BadRequestException(MESSAGES.ERROR.COINZONE_ERROR);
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
