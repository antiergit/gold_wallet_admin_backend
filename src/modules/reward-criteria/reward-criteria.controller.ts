import {
  Body,
  Controller,
  Delete,
  Get,
  HttpException,
  Param,
  Post,
  Put,
  UseGuards,
} from '@nestjs/common';
import { RewardCriteriaService } from './reward-criteria.service';
import {
  AddRewardCriteriaDto,
  DeleteCriteriaRequestDto,
  EditParamsRequestDto,
  EditRewardCriteriaDto,
  GetParamsRequestDto,
} from './reward-criteria.dto';
import { successResponse } from 'src/helpers/responseHandler';
import { API_OPERATIONS, MESSAGES } from 'src/constants';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { AccessTokenGuard } from 'src/common/guard/accessTokenGuard';

@ApiTags('REWARD-CRITERIA')
@ApiBearerAuth()
@UseGuards(AccessTokenGuard)
@Controller('/reward-criteria')
export class RewardCriteriaController {
  constructor(private readonly rewardCriteriaService: RewardCriteriaService) {}

  @ApiOperation(API_OPERATIONS.REWARDS.REWARD_CRITERIA)
  @Get('/list/:page/:limit')
  async rewardCriteriaList(@Param() param: GetParamsRequestDto): Promise<any> {
    try {
      const result = await this.rewardCriteriaService.rewardCriteriaList(param);
      return successResponse(
        MESSAGES.REWARD_CRITERIA.REWARD_CRITERIA_FETCHED,
        result,
      );
    } catch (error) {
      throw new HttpException(error.message, error.status);
    }
  }

  @ApiOperation(API_OPERATIONS.REWARDS.DELETE_REWARD_CRITERIA)
  @Delete('/delete/:criteriaId')
  async deleteRewardCriteria(
    @Param() params: DeleteCriteriaRequestDto,
  ): Promise<any> {
    try {
      const result = await this.rewardCriteriaService.deleteRewardCriteria(
        params.criteriaId,
      );
      return successResponse(
        MESSAGES.REWARD_CRITERIA.REWARD_CRITERIA_DELETE,
        result,
      );
    } catch (error) {
      throw new HttpException(error.message, error.status || 500);
    }
  }

  @ApiOperation(API_OPERATIONS.REWARDS.CREATE_REWARD_CRITERIA)
  @Post('/add')
  async addRewardCriteria(@Body() payload: AddRewardCriteriaDto): Promise<any> {
    try {
      await this.rewardCriteriaService.addRewardCriteria(payload);
      return successResponse(
        MESSAGES.REWARD_CRITERIA.REWARD_CRITERIA_FETCHED,
        {},
      );
    } catch (error) {
      throw new HttpException(error.message, error.status || 500);
    }
  }

  @ApiOperation(API_OPERATIONS.REWARDS.EDIT_REWARD_CRITERIA)
  @Put('/edit/:swapCriteriaId/:referalCriteriaId')
  async editRewardCriteria(
    @Param() params: EditParamsRequestDto,
    @Body() payload: EditRewardCriteriaDto,
  ): Promise<any> {
    try {
      const result = await this.rewardCriteriaService.editRewardCriteria(
        params,
        payload,
      );
      return successResponse(
        MESSAGES.REWARD_CRITERIA.REWARD_CRITERIA_UPDATED,
        result,
      );
    } catch (error) {
      throw new HttpException(error.message, error.status || 500);
    }
  }
}
