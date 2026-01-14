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
import { NftListService } from './nft-transaction.service';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { GetNftListDto } from './nft-transaction.dto';
import { successResponse } from 'src/helpers/responseHandler';
import { API_OPERATIONS, MESSAGES } from 'src/constants';
import { GetParamsRequestDto } from '../users/users.dto';
import { DownloadCsvFile } from '../transaction-history/transaction-history.dto';
import { Response } from 'express';
import { AccessTokenGuard } from 'src/common/guard/accessTokenGuard';

@ApiTags('NFT')
@ApiBearerAuth()
@UseGuards(AccessTokenGuard)
@Controller('/nft')
export class NftListController {
  constructor(private readonly nftListService: NftListService) {}

  @ApiOperation(API_OPERATIONS.NFT.GET_ALL_NFT_LIST)
  @Post('/get-all-nft-listing/:page/:limit')
  async getAllNftListing(
    @Body() body: GetNftListDto,
    @Param() param: GetParamsRequestDto,
  ): Promise<any> {
    try {
      const result = await this.nftListService.getAllNftList(body, param);
      return successResponse(MESSAGES.NFT.NFT_LIST_FETCHED, result);
    } catch (error) {
      throw new HttpException(error.message, error.status);
    }
  }

  @ApiOperation(API_OPERATIONS.NFT.DOWNLOAD_CSV)
  @Post('nft-transaction-download')
  async downloadUsersExcel(
    @Body() body: DownloadCsvFile,
    @Res() res: Response,
  ): Promise<void> {
    try {
      const workbook = await this.nftListService.nftTransactionDownload(body);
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
