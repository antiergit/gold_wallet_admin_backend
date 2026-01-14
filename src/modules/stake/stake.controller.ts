import { Controller, Get, HttpException, Param, UseGuards, Body, Patch } from '@nestjs/common';
import { StakeService } from './stake.service';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { AccessTokenGuard } from 'src/common/guard/accessTokenGuard';
import { API_OPERATIONS, MESSAGES } from 'src/constants';
import { successResponse } from 'src/helpers/responseHandler';
import { GetParamsRequestDto, UpdateStakeStatusDto } from './stake.dto';


@ApiTags('STAKE')
@ApiBearerAuth()
@UseGuards(AccessTokenGuard)
@Controller('stake')
export class StakeController {
  constructor(private readonly stakeService: StakeService) {}

  @ApiOperation(API_OPERATIONS.STAKE.LIST)
  @Get('/list/:page/:limit')
  async getStakes(@Param() params: GetParamsRequestDto) { 
    try{
    const result = await this.stakeService.stakeList(params);
    return successResponse(MESSAGES.STAKE.STAKE_LIST_FETCHED, result);
  } catch (error) {
    throw new HttpException(error.message, error.status);
  }
  }

  @ApiOperation(API_OPERATIONS.STAKE.UPDATE_STATUS)
  @Patch('/update-status')
  async updateStakeStatus(@Body() body: UpdateStakeStatusDto) {
    try {
      const result = await this.stakeService.updateStakeStatus(body);
      return successResponse(MESSAGES.STAKE.STAKE_STATUS_UPDATED, result);
    } catch (error) {
      throw new HttpException(error.message, error.status);
    }
  }
}