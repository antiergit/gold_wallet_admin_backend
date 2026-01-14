import {
  Body,
  Controller,
  Delete,
  Get,
  HttpException,
  Param,
  Post,
  Put,
  Query,
  UseGuards,
} from '@nestjs/common';
import { OtcService } from './otc.service';
import {
  CreateOtcDto,
  UpdateOtcDto,
  OtcFilterDto,
  GetParamsRequestDto,
} from './otc.dto';
import { successResponse } from 'src/helpers/responseHandler';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { AccessTokenGuard } from 'src/common/guard/accessTokenGuard';

@ApiTags('OTC')
@Controller('otc')
@ApiBearerAuth()
@UseGuards(AccessTokenGuard)
export class OtcController {
  constructor(private readonly otcService: OtcService) {}

  // @ApiOperation({
  //   description: 'Get all OTC orders with pagination and filters',
  // })
  // @Get('/list/:page/:limit')
  // async getOtcOrders(
  //   @Param() params: GetParamsRequestDto,
  //   @Query() query: OtcFilterDto,
  // ): Promise<any> {
  //   try {
  //     const result = await this.otcService.getOtcOrders(params, query);
  //     return successResponse('OTC orders fetched successfully', result);
  //   } catch (error) {
  //     throw new HttpException(error.message, error.status);
  //   }
  // }

  @Post('trade/settings')
  async createTradeSettings(
    @Body() body: { min_usdt: number; max_usdt: number; min_tut: number; max_tut: number; value_of_tut: number; usdt_fees: number; tut_fees: number, coin_family: number },
  ): Promise<any> {
    try {
      await this.otcService.updateTradeSettings(body);
      return successResponse('Trade settings updated successfully', {});
    } catch (error) {
      throw new HttpException(error.message, error.status || 500);
    }
  }
  

  @ApiOperation({
    description: 'Get OTC controls',
  })
  @Get('/get_min_max')
  async getOtcControls(): Promise<any> {
    try {
      const result = await this.otcService.getOtcControls();
      return successResponse('OTC controls fetched successfully', result);
    } catch (error) {
      throw new HttpException(error.message, error.status);
    }
  }


  @Post('transactions/list')
  async listTransactions(@Body() body: { page?: number; limit?: number }) {
    try {
      const { page, limit } = body || {};
      const result = await this.otcService.listTransactions(page, limit);
      const pageNo = page && page > 0 ? page : 1;
      const limitNo = limit && limit > 0 ? limit : 10;
      return successResponse('Transactions fetched', {
        data: result.rows,
        meta: {
          page: pageNo,
          pages: Math.ceil(result.count / limitNo),
          perPage: limitNo,
          total: result.count,
        },
      });
    } catch (error) {
      throw new HttpException(error.message, error.status || 500);
    }
  }

  // @ApiOperation({
  //   description: 'Update OTC controls',
  // })
  // @Put()
  // async updateOtcControls(
  //   @Body() body: any,
  // ): Promise<any> {
  //   try {
  //     const result = await this.otcService.updateOtcControls(body);
  //     return successResponse('OTC controls updated successfully', result);
  //   } catch (error) {
  //     throw new HttpException(error.message, error.status);
  //   }
  // }

} 