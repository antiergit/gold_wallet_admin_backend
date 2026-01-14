import {
  Body,
  Controller,
  Get,
  HttpException,
  Param,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { RewardRequestsService } from './reward-requests.service';
import {
  GetParamsRequestDto,
  ListFilterDto,
  RewardApproveRejectDto,
} from './reward-requests.dto';
import { successResponse } from 'src/helpers/responseHandler';
import { API_OPERATIONS, MESSAGES } from 'src/constants';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { AccessTokenGuard } from 'src/common/guard/accessTokenGuard';

@ApiTags('REWARD-REQUESTS')
@ApiBearerAuth()
@UseGuards(AccessTokenGuard)
@Controller('/reward-requests')
export class RewardRequestsController {
  constructor(private readonly rewardRequestsService: RewardRequestsService) {}

  @ApiOperation(API_OPERATIONS.REWARDS.REWARD_REQUESTS)
  @Get('/list/:page/:limit')
  async rewardRequestList(
    @Param() param: GetParamsRequestDto,
    @Query() query: ListFilterDto,
  ): Promise<any> {
    try {
      const result = await this.rewardRequestsService.rewardRequestList(
        param,
        query,
      );
      return successResponse(
        MESSAGES.REWARD_REQUESTS.REWARD_REQUESTS_FETCHED,
        result,
      );
    } catch (error) {
      throw new HttpException(error.message, error.status);
    }
  }

  @ApiOperation(API_OPERATIONS.REWARDS.REWARD_REQUESTS_APPROVE_REJECT)
  @Post('/approve-reject')
  async rewardApproveReject(
    @Body() payload: RewardApproveRejectDto,
  ): Promise<any> {
    try {
      const result =
        await this.rewardRequestsService.rewardApproveReject(payload);
      return successResponse(
        MESSAGES.REWARD_REQUESTS.REWARD_REQUESTS_UPDATED,
        result,
      );
    } catch (error) {
      throw new HttpException(error.message, error.status || 500);
    }
  }
}
