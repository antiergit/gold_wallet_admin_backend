import {
  Body,
  Controller,
  HttpException,
  HttpStatus,
  Param,
  Post,
  Res,
  UseGuards,
} from '@nestjs/common';
import { TransactionHistoryService } from './transaction-history.service';
import {
  DownloadCsvFile,
  GetParamsRequestDto,
  GetTransactionDto,
} from './transaction-history.dto';
import { successResponse } from 'src/helpers/responseHandler';
import { API_OPERATIONS, MESSAGES } from 'src/constants';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { AccessTokenGuard } from 'src/common/guard/accessTokenGuard';
import { Response as ExpressResponse } from 'express';
@ApiTags('TRANSACTION-HISTORY')
@ApiBearerAuth()
@UseGuards(AccessTokenGuard)
@Controller('/transaction-history')
export class TransactionHistoryController {
  constructor(private readonly transactionService: TransactionHistoryService) {}

  @ApiOperation(API_OPERATIONS.TRANSACTIONS.GET_ALL_TRANSACTIONS)
  @Post('/get-all-transactions/:page/:limit')
  async getAllTransactions(
    @Body() body: GetTransactionDto,
    @Param() param: GetParamsRequestDto,
  ): Promise<any> {
    try {
      const result = await this.transactionService.getAllTransactions(
        body,
        param,
      );
      return successResponse(MESSAGES.TRANSACTION.TRANSACTIONS_FETCHED, result);
    } catch (error) {
      throw new HttpException(error.message, error.status);
    }
  }

  @Post('transaction-download')
  async downloadUsersExcel(
    @Body() body: DownloadCsvFile,
    @Res() res: ExpressResponse,
  ): Promise<void> {
    try {
      res.setHeader(
        'Content-Type',
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      );
      res.setHeader(
        'Content-Disposition',
        'attachment; filename=UserList.xlsx',
      );

      await this.transactionService.transactionsDownloadStream(body, res);

      // Optionally close the response
      res.end();
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  // @ApiOperation(API_OPERATIONS.TRANSACTIONS.GET_ALL_TRANSACTIONS)
  // @Post('/get-all-nft-transactions/:page/:limit')
  // async getAllNftTransactions(
  //   @Body() body: GetTransactionDto,
  //   @Param() param: GetParamsRequestDto,
  // ): Promise<any> {
  //   try {
  //     const result = await this.transactionService.getAllNftTransactions(
  //       body,
  //       param,
  //     );
  //     return successResponse(MESSAGES.TRANSACTION.TRANSACTIONS_FETCHED, result);
  //   } catch (error) {
  //     throw new HttpException(error.message, error.status);
  //   }
  // }
}
