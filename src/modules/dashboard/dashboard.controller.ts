import {
  Body,
  Controller,
  Get,
  HttpException,
  Param,
  Post,
  Query,
  UseGuards
} from '@nestjs/common';
import { DashboardService } from './dashboard.service';
import {
  GetNewlyAddedUserFilter,
  GetParamsRequestDto,
  GetTransactionDataDto,
  RecentTransactionsDto,
} from './dashboard.dto';
import { successResponse } from 'src/helpers/responseHandler';
import { API_OPERATIONS, MESSAGES } from 'src/constants';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { AccessTokenGuard } from 'src/common/guard/accessTokenGuard';

@ApiTags('DASHBOARD')
@ApiBearerAuth()
@UseGuards(AccessTokenGuard)
@Controller('/dashboard')
export class DashboardController {
  constructor(private readonly dashboardService: DashboardService) {}

  @ApiOperation(API_OPERATIONS.DASHBOARD.TRANSACTION_VOLUME)
  @Get('/transaction-volume')
  async TransactionVolume(
    @Query('filter')
    filter: 'day' | 'yesterday' | 'week' | 'month' | 'year' | 'all' | 'none',
    // @Query('fromDate') fromDate?: string,
    // @Query('toDate') toDate?: string,
  ): Promise<any> {
    try {
      const result = await this.dashboardService.transactionVolume(
        filter,
        // fromDate,
        // toDate,
      );
      return successResponse(MESSAGES.DASHBOARD.TRANSACTION_VOLUME, result);
    } catch (error) {
      throw new HttpException(error.message, error.status);
    }
  }

  @ApiOperation(API_OPERATIONS.DASHBOARD.WALLETS_TOTAL_BALANCE)
  @Get('/wallets-total-balance')
  async getWalletsTotalBalance(
    @Query('filter')
    filter: 'day' | 'yesterday' | 'week' | 'month' | 'year' | 'all' | 'none',
    @Query('fromDate') fromDate?: string,
    @Query('toDate') toDate?: string,
  ): Promise<any> {
    try {
      const result = await this.dashboardService.walletsTotalBalance(
        filter,
        fromDate,
        toDate,
      );
      return successResponse(MESSAGES.DASHBOARD.WALLETS_TOTAL_BALANCE, result);
    } catch (error) {
      throw new HttpException(error.message, error.status);
    }
  }

  @ApiOperation(API_OPERATIONS.DASHBOARD.TRANSACTION_DATA_VOLUME)
  @Get('/transaction-data-volume')
  async TransactionDataVolume(
    @Query('filter') filter: 'day' | 'week' | 'month' | 'year' | 'all',
  ): Promise<any> {
    try {
      const result = await this.dashboardService.transactionDataVolume(filter);
      return successResponse(MESSAGES.DASHBOARD.TRANSACTION_VOLUME, result);
    } catch (error) {
      throw new HttpException(error.message, error.status);
    }
  }

  @Get('/graph-total-balance')
  async getGraphTotalBalance(
    @Query('filter')
    filter: 'day' | 'yesterday' | 'week' | 'month' | 'year' | 'all',
  ): Promise<any> {
    try {
      const result = await this.dashboardService.getGraphStats(filter);
      return successResponse(MESSAGES.DASHBOARD.WALLETS_TOTAL_BALANCE, result);
    } catch (error) {
      throw new HttpException(error.message, error.status || 500);
    }
  }

  @ApiOperation(API_OPERATIONS.DASHBOARD.TRANSACTION_DATA)
  @Post('/transaction-data')
  async getTransactionData(@Body() body: GetTransactionDataDto): Promise<any> {
    try {
      const result = await this.dashboardService.getTransactionData(body);
      return successResponse(MESSAGES.DASHBOARD.TRANSACTION_DATA, result);
    } catch (error) {
      throw new HttpException(error.message, error.status);
    }
  }

  @ApiOperation(API_OPERATIONS.DASHBOARD.TOTAL_INSTALL_UNINSTALL)
  @Get('/install-uninstall-apps')
  async installUnistallApps(): Promise<any> {
    try {
      const result = await this.dashboardService.getInstallUninstallApps();
      return successResponse(MESSAGES.DASHBOARD.INSTALL_UNINSTALL, result);
    } catch (error) {
      throw new HttpException(error.message, error.status);
    }
  }

  @ApiOperation(API_OPERATIONS.TRANSACTIONS.GET_ALL_TRANSACTIONS)
  @Get('/recent-transactions/:page/:limit')
  async getAllTransactions(
    // @Body() body: RecentTransactionsDto,
    @Param() param: GetParamsRequestDto,
  ): Promise<any> {
    try {
      const result = await this.dashboardService.recentTransactions(param);
      return successResponse(MESSAGES.TRANSACTION.TRANSACTIONS_FETCHED, result);
    } catch (error) {
      throw new HttpException(error.message, error.status);
    }
  }

  @Get('/total-referral-referee')
  async totalReferralReferee(): Promise<unknown> {
    try {
      const result = await this.dashboardService.totalReferralReferee();
      return successResponse(MESSAGES.DASHBOARD.REFERRAL_REFEREE, result);
    } catch (error) {
      throw new HttpException(error.message, error.status);
    }
  }

  @Post('/latest-user-info')
  async getLatestUserInfo(
    @Body() filters: GetNewlyAddedUserFilter,
  ): Promise<unknown> {
    try {
      const result = await this.dashboardService.fetchLatestUserInfo(filters);
      return successResponse(MESSAGES.DASHBOARD.LATEST_USER_INFO, result);
    } catch (error) {
      throw new HttpException(error.message, error.status);
    }
  }
}
