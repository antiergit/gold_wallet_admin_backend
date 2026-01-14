import {
  Body,
  Controller,
  Delete,
  Get,
  HttpException,
  Param,
  ParseIntPipe,
  Post,
  Put,
  UseGuards,
} from '@nestjs/common';
import { BannersService } from './banners.service';
import {
  CreateBannerDto,
  BannersIdDto,
  GetParamsRequestDto,
  BannersEditDto,
} from './banners.dto';
import { successResponse } from 'src/helpers/responseHandler';
import { API_OPERATIONS, MESSAGES } from 'src/constants';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { AccessTokenGuard } from 'src/common/guard/accessTokenGuard';

@ApiTags('BANNERS')
@ApiBearerAuth()
@UseGuards(AccessTokenGuard)
@Controller('/banners')
export class BannersController {
  constructor(private readonly bannersService: BannersService) {}

  @ApiOperation(API_OPERATIONS.BANNERS.BANNERS_LIST)
  @Get('/list/:page/:limit')
  async BannerList(@Param() param: GetParamsRequestDto): Promise<any> {
    try {
      const result = await this.bannersService.bannersList(param);
      return successResponse(MESSAGES.BANNERS.BANNERS_FETCHED, result);
    } catch (error) {
      throw new HttpException(error.message, error.status);
    }
  }

  @ApiOperation(API_OPERATIONS.REWARDS.DELETE_REWARD_CRITERIA)
  @Delete('/delete/:bannerId')
  async deleteRewardCriteria(@Param() params: BannersIdDto): Promise<any> {
    try {
      await this.bannersService.deleteRewardCriteria(params.bannerId);
      return successResponse(MESSAGES.BANNERS.BANNERS_DELETE, {});
    } catch (error) {
      throw new HttpException(error.message, error.status || 500);
    }
  }

  @ApiOperation(API_OPERATIONS.BANNERS.CREATE_BANNER)
  @Post('/add')
  async addRewardCriteria(@Body() payload: CreateBannerDto): Promise<any> {
    try {
      await this.bannersService.addBanner(payload);
      return successResponse(MESSAGES.BANNERS.BANNER_CREATED, {});
    } catch (error) {
      throw new HttpException(error.message, error.status || 500);
    }
  }

  @ApiOperation(API_OPERATIONS.REWARDS.EDIT_REWARD_CRITERIA)
  @Put('/edit/:bannerId')
  async editRewardCriteria(
    @Param('bannerId', ParseIntPipe) bannerId: number,
    @Body() payload: BannersEditDto,
  ): Promise<any> {
    try {
      await this.bannersService.editBanner(bannerId, payload);

      return successResponse(MESSAGES.BANNERS.BANNERS_UPDATED, {});
    } catch (error) {
      throw new HttpException(error.message, error.status || 500);
    }
  }
}
