import {
  Body,
  Controller,
  Get,
  HttpException,
  HttpStatus,
  Param,
  Post,
  Query,
  Res,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { RewardHistoryService } from './reward-history.service';
import { successResponse } from 'src/helpers/responseHandler';
import { API_OPERATIONS, MESSAGES } from 'src/constants';
import { ParamsRequestDtoForGet } from 'src/common/common.dto';
import { RewardFilterDto } from './reward-history.dto';
import { DownloadCsvFile } from '../transaction-history/transaction-history.dto';
import { Response } from 'express';
import { AccessTokenGuard } from 'src/common/guard/accessTokenGuard';

@Controller('/reward-history')
@ApiBearerAuth()
@UseGuards(AccessTokenGuard)
@ApiTags('REWARD-HISTORY')
export class RewardHistoryController {
  constructor(private readonly rewardHistoryService: RewardHistoryService) {}

  @ApiOperation(API_OPERATIONS.REWARDS.GET_REWARD_INSIGHTS)
  @Get('/reward-insights')
  async rewardInsights(): Promise<any> {
    try {
      const result = await this.rewardHistoryService.rewardInsights();
      return successResponse(MESSAGES.REWARD_HISTORY.REWARD_INSIGHTS, result);
    } catch (error) {
      throw new HttpException(error.message, error.status);
    }
  }

  @ApiOperation(API_OPERATIONS.REWARDS.GET_REWARD_HISTORY)
  @Get('/reward-history/:page/:limit')
  async rewardHistory(
    @Param() param: ParamsRequestDtoForGet,
    @Query() query: RewardFilterDto,
  ): Promise<any> {
    try {
      const result = await this.rewardHistoryService.rewardHistory(
        param,
        query,
      );
      return successResponse(MESSAGES.REWARD_HISTORY.REWARD_HISTORY, result);
    } catch (error) {
      throw new HttpException(error.message, error.status);
    }
  }

  @ApiOperation(API_OPERATIONS.NFT.DOWNLOAD_CSV)
  @Post('reward-history-download')
  async downloadUsersExcel(
    @Body() body: DownloadCsvFile,
    @Res() res: Response,
  ): Promise<void> {
    try {
      const workbook =
        await this.rewardHistoryService.rewardHistoryDownload(body);
      res.setHeader(
        'Content-Type',
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      );
      res.setHeader(
        'Content-Disposition',
        'attachment; filename=UserList.xlsx',
      );
      await workbook.xlsx.write(res);
      res.status(HttpStatus.OK).end();
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }
}
