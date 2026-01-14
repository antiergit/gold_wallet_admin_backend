import {
  Controller,
  Get,
  HttpException,
  Param,
  Query,
  Res,
  UseGuards,
  HttpStatus,
  Post,
  Body,
} from '@nestjs/common';
import { Response } from 'express';
import { UsersService } from './users.service';
import { successResponse } from 'src/helpers/responseHandler';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import * as usersDto from './users.dto';
import { API_OPERATIONS, MESSAGES } from 'src/constants';
import { AccessTokenGuard } from 'src/common/guard/accessTokenGuard';
import { ParamsRequestDtoForGet } from 'src/common/common.dto';

@ApiTags('USERS')
@ApiBearerAuth()
@UseGuards(AccessTokenGuard)
@Controller('/users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @ApiOperation(API_OPERATIONS.USERS.USER_DETAIL)
  @Post('/get-user-details')
  async getUserDetails(@Body() body: usersDto.GetMultichainDto): Promise<any> {
    try {
      const { userId, network } = body;
      const result = await this.usersService.fetchWalletDetails(
        userId,
        network,
      );
      return successResponse(MESSAGES.USER.USER_DETAIL_FETCHED, result);
    } catch (error) {
      throw new HttpException(error.message, error.status);
    }
  }

  @ApiOperation(API_OPERATIONS.USERS.ASSETS_LIST)
  @Post('/get-assets')
  async getAssets(@Body() body: usersDto.GetAssetsDto): Promise<any> {
    try {
      const { userId, network } = body;

      const result = await this.usersService.getAssetsDetail(userId, network);
      return successResponse(MESSAGES.USER.GET_RECORD, result);
    } catch (error) {
      throw new HttpException(error.message, error.status);
    }
  }

  @ApiOperation(API_OPERATIONS.USERS.USER_LIST)
  @Post('list/:page/:limit')
  async getAllUsers(
    @Param() params: usersDto.GetParamsRequestDto,
    @Body() body: usersDto.GetUsersDetailsDto,
  ): Promise<any> {
    try {
      const result = await this.usersService.getAllUsers(params, body);
      return successResponse(MESSAGES.USER.USER_LIST_FETCHED, result);
    } catch (error) {
      throw new HttpException(error.message, error.status);
    }
  }
  @ApiOperation(API_OPERATIONS.USERS.DOWNLOAD_CSV)
  @Post('download')
  async downloadUsersExcel(
    @Body() body: usersDto.UsersDownloadDto,
    @Res() res: Response,
  ): Promise<void> {
    try {
      const workbook = await this.usersService.userDownloads(body);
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
      console.error('Error generating Excel file:', error);
      throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }
  @ApiOperation(API_OPERATIONS.USERS.REWARD_DETAIL)
  @Get('reward-detail/:page/:limit')
  async getRewardDetail(
    @Param() params: usersDto.GetParamsRequestDto,
    @Query() query: usersDto.RewardDetailDto,
  ): Promise<any> {
    try {
      const result = await this.usersService.getRewardDetail(params, query);
      return successResponse(MESSAGES.USER.REWARD_FETCHED, result);
    } catch (error) {
      throw new HttpException(error.message, error.status);
    }
  }

  @ApiOperation(API_OPERATIONS.USERS.USER_REWARD_COUNTS)
  @Get('users-reward-count')
  async usersRewardCount(
    @Query() query: usersDto.RewardCountDto,
  ): Promise<any> {
    try {
      const result = await this.usersService.usersRewardCount(query);
      return successResponse(MESSAGES.USER.USERS_REWARD_FETCHED, result);
    } catch (error) {
      throw new HttpException(error.message, error.status);
    }
  }

  @ApiOperation(API_OPERATIONS.USERS.USER_REWARD_COUNTS)
  @Get('users-detail-count')
  async usersDetailCount(
    @Query() query: usersDto.RewardCountDto,
  ): Promise<any> {
    try {
      const result = await this.usersService.userDetailCount(query);
      return successResponse(MESSAGES.USER.USERS_REWARD_FETCHED, result);
    } catch (error) {
      throw new HttpException(error.message, error.status);
    }
  }
  @ApiOperation(API_OPERATIONS.USERS.REFERRAL_LIST)
  @Get('referral-users/:page/:limit')
  async referralUsers(
    @Param() params: usersDto.GetParamsRequestDto,
    @Query() query: usersDto.ReferralUserDto,
  ): Promise<any> {
    try {
      const result = await this.usersService.getReferralUsers(params, query);
      return successResponse(MESSAGES.USER.USERS_REFERRALS_FETCHED, result);
    } catch (error) {
      throw new HttpException(error.message, error.status);
    }
  }

  @ApiOperation(API_OPERATIONS.USERS.TRANSACTION_LIST)
  @Post('transaction-history/:page/:limit')
  async usersTransactionHistory(
    @Param() params: usersDto.GetParamsRequestDto,
    @Body() body: usersDto.UsersTransactionDto,
  ): Promise<any> {
    try {
      const result = await this.usersService.transactionHistory(params, body);
      return successResponse(MESSAGES.USER.TRANSACTION_FETCHED, result);
    } catch (error) {
      throw new HttpException(error.message, error.status);
    }
  }

  @ApiOperation(API_OPERATIONS.USERS.NETWORK_LIST)
  @Get('networks')
  async getNetworks(): Promise<any> {
    try {
      const result = await this.usersService.getNetworks();
      return successResponse(MESSAGES.COINS.GET_NETWORKS, result);
    } catch (error) {
      throw new HttpException(error.message, error.status);
    }
  }

  @ApiOperation(API_OPERATIONS.USERS.DOWNLOAD_CSV)
  @Post('transaction-history-download')
  async transactionHistoryDownload(
    @Body() body: usersDto.UsersTransactionDto,
    @Res() res: Response,
  ): Promise<void> {
    try {
      const workbook = await this.usersService.transactionHistoryDownload(body);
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
      console.error('Error generating Excel file:', error);
      throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  @Get('get-unique-users/:page/:limit')
  async getUniqueUsers(@Param() param: ParamsRequestDtoForGet): Promise<any> {
    try {
      const result = await this.usersService.getUniqueUsers(param);
      return successResponse(MESSAGES.USER.UNIQUE_USERS_FETCHED, result);
    } catch (error) {
      throw new HttpException(error.message, error.status);
    }
  }
}
