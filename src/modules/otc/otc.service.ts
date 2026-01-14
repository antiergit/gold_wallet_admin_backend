import { HttpException, Inject, Injectable } from '@nestjs/common';
import {
  CreateOtcDto,
  UpdateOtcDto,
  OtcFilterDto,
  GetParamsRequestDto,
  OTC_STATUS,
  TRANSACTION_TYPE,
} from './otc.dto';
import { throwError } from 'src/helpers/responseHandler';
import { OTC_CONTROLS_REPOSITORY, SEQUELIZE_OTC, SEQUELIZE } from 'src/constants';
import OtcControls from 'src/common/databases/mysql/entities/otc_controls.entity';
import OtcAdminControls from 'src/common/databases/mysql/otc-entities/admin_controls.entity';
import { Sequelize } from 'sequelize-typescript';
import { Op } from 'sequelize';
import Coins from 'src/common/databases/mysql/entities/coins.entity';
import OtcCoins from 'src/common/databases/mysql/otc-entities/coins.entity';
import OtcBuySellTrade from 'src/common/databases/mysql/otc-entities/otc_buy_sell_trade.entity';


// Mock entity - replace with actual entity when created
interface OtcOrder {
  id: number;
  userId: number;
  tokenSymbol: string;
  amount: number;
  pricePerToken: number;
  totalValue: number;
  transactionType: TRANSACTION_TYPE;
  status: OTC_STATUS;
  notes?: string;
  adminNotes?: string;
  createdAt: Date;
  updatedAt: Date;
}

@Injectable()
export class OtcService {
  constructor(
    @Inject(OTC_CONTROLS_REPOSITORY)
    private readonly otcControlsRepository: typeof OtcControls,
    @Inject(SEQUELIZE_OTC)
    private readonly otcSequelize: Sequelize,
    @Inject(SEQUELIZE)
    private readonly sequelize: Sequelize,
  ) { }

  async getOtcOrders(
    params: GetParamsRequestDto,
    filters: OtcFilterDto,
  ): Promise<{ list: OtcOrder[]; totalCount: number }> {
    try {
      const { page, limit } = params;
      const validatedPage = Math.max(page, 1);
      const validatedLimit = Math.max(limit, 1);
      const offset = (validatedPage - 1) * validatedLimit;

      let filteredOrders = [];

      // Apply filters
      if (filters.status) {
        filteredOrders = filteredOrders.filter(
          (order) => order.status === filters.status,
        );
      }
      if (filters.transactionType) {
        filteredOrders = filteredOrders.filter(
          (order) => order.transactionType === filters.transactionType,
        );
      }
      if (filters.tokenSymbol) {
        filteredOrders = filteredOrders.filter((order) =>
          order.tokenSymbol
            .toLowerCase()
            .includes(filters.tokenSymbol.toLowerCase()),
        );
      }
      if (filters.search) {
        filteredOrders = filteredOrders.filter(
          (order) =>
            order.notes?.toLowerCase().includes(filters.search.toLowerCase()) ||
            order.adminNotes
              ?.toLowerCase()
              .includes(filters.search.toLowerCase()),
        );
      }

      const totalCount = filteredOrders.length;
      const list = filteredOrders.slice(offset, offset + validatedLimit);

      return { list, totalCount };
    } catch (error) {
      throw new HttpException(error.message, error.status || 500);
    }
  }

  async getOtcControls(): Promise<any> {
    try {
      const value_exist = await this.otcSequelize.getRepository(OtcAdminControls).findOne({
        attributes: ['value'],
        where: { control: 'VALUE_OF_TUT', coin_id: null }
      });

      const min_max_data = await this.otcSequelize.getRepository(OtcCoins).findAll({
        attributes: ['coin_id', 'coin_symbol', 'min', 'max','coin_family'],
        where: { [Op.or]: [{ coin_symbol: 'USDT' }, { otc_enable: 1 }] },
        order: [['coin_symbol', 'ASC']]
      });

      const fees_data = await this.otcSequelize.getRepository(OtcAdminControls).findAll({
        attributes: ['control', 'value','coin_id'],
        where: {
          [Op.or]: [{ control: 'USDT' }, { control: 'TUT' }],
          coin_id: { [Op.ne]: null }
        },
        order: [['control', 'ASC']]
      });


      return {
        value_of_tut: value_exist ? value_exist.value : "0",
        min_max_data: min_max_data,
        minted_amount: 0,
        fees_data: fees_data
      }
    } catch (error) {

      throw new HttpException(error.message, error.status || 500);
    }

  }

  async updateOtcControls(data: any): Promise<any> {
    try {
      const { id, value, status, description } = data;

      const control = await this.otcControlsRepository.findByPk(id);
      if (!control) {
        throwError('OTC control not found');
      }

      if (value !== undefined) {
        control.value = value;
      }
      if (status !== undefined) {
        control.status = status;
      }
      if (description !== undefined) {
        control.description = description;
      }

      control.updated_at = new Date();
      await control.save();

      return control;
    } catch (error) {
      throw new HttpException(error.message, error.status || 500);
    }
  }

  async updateTradeSettings(body: { min_usdt: number, max_usdt: number, min_tut: number, max_tut: number, value_of_tut: number, usdt_fees: number, tut_fees: number, coin_family: number }): Promise<void> {
    const { min_usdt, max_usdt, min_tut, max_tut, value_of_tut, usdt_fees, tut_fees, coin_family } = body;

    await this.otcSequelize.getRepository(OtcCoins).update(
      { min: min_usdt, max: max_usdt, coin_family: coin_family },
      { where: { coin_symbol: 'USDT' } }
    );

    await this.otcSequelize.getRepository(OtcCoins).update(
      { min: min_tut, max: max_tut },
      { where: { otc_enable: 1 } as any }
    );

    const controlsRepo = this.otcSequelize.getRepository(OtcAdminControls);
    const valueExist = await controlsRepo.findOne({
      attributes: ['value'],
      where: { control: 'VALUE_OF_TUT', coin_id: null }
    });

    if (valueExist) {
      await controlsRepo.update(
        { value: value_of_tut.toString() },
        { where: { control: 'VALUE_OF_TUT', coin_id: null } }
      );
    } else {
      await controlsRepo.create({
        coin_id: null as any,
        control: 'VALUE_OF_TUT',
        value: value_of_tut.toString(),
        created_at: new Date() as any,
        updated_at: new Date() as any,
      } as any);
    }

    await controlsRepo.update(
      { value: usdt_fees.toString() },
      { where: { control: 'USDT', coin_id: { [Op.ne]: null } } }
    );

    await controlsRepo.update(
      { value: tut_fees.toString() },
      { where: { control: 'TUT', coin_id: { [Op.ne]: null } } }
    );
  }

  async listTransactions(page?: number, limit?: number): Promise<{ rows: any[]; count: number }> {
    const pageNo = page && page > 0 ? page : 1;
    const limitNo = limit && limit > 0 ? limit : 10;
    const offset = pageNo === 1 ? 0 : (pageNo - 1) * limitNo;

    const where: any = {
      [Op.or]: [
        { status: 'pending' },
        { status: 'completed' },
        { status: 'failed' },
      ],
    };

    const repo = this.otcSequelize.getRepository(OtcBuySellTrade);
    const result = await repo.findAndCountAll({
      attributes: [
        'id',
        'user_id',
        'from_adrs',
        'to_adrs',
        'type',
        'pay_coin_id',
        'pay_amount',
        'fee',
        'status',
        'created_at',
        'trnx_id',
      ],
      where,
      limit: limitNo,
      offset,
      order: [['id', 'DESC']],
    });

    return { rows: result.rows as any[], count: result.count };
  }

}
