import {
  Body,
  Controller,
  HttpException,
  Param,
  Post,
  UseGuards,
} from '@nestjs/common';
import { BlockchainStatusService } from './blockchain-status.service';
import { GetParamsRequestDto, GetBlockchainDto } from './blockchain-status.dto';
import { successResponse } from 'src/helpers/responseHandler';
import { API_OPERATIONS, MESSAGES } from 'src/constants';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { AccessTokenGuard } from 'src/common/guard/accessTokenGuard';

@ApiTags('BLOCKCHAIN-STATUS')
@ApiBearerAuth()
@UseGuards(AccessTokenGuard)
@Controller('/blockchain-status')
export class BlockchainStatusController {
  constructor(private readonly blockchainService: BlockchainStatusService) {}

  @ApiOperation(API_OPERATIONS.BLOCKCHAIN_STATUS.LIST)
  @Post('/list/:page/:limit')
  async BlockchainStatus(
    @Param() param: GetParamsRequestDto,
    @Body() body: GetBlockchainDto,
  ): Promise<any> {
    try {
      const result = await this.blockchainService.fetchBlockchainList(
        param,
        body,
      );
      return successResponse(MESSAGES.BANNERS.BANNERS_FETCHED, result);
    } catch (error) {
      throw new HttpException(error.message, error.status);
    }
  }
}
