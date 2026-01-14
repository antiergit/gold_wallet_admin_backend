import {
  Body,
  Controller,
  Get,
  HttpException,
  Param,
  ParseIntPipe,
  Post,
  Put,
  UseGuards,
} from '@nestjs/common';
import { SettingsService } from './settings.service';
import { ChangePasswordDto, PageEditDto, Update2faDto ,UpdateMaintenanceModeDto,Verify2faDto} from './settings.dto';
import { successResponse } from 'src/helpers/responseHandler';
import { API_OPERATIONS, MESSAGES } from 'src/constants';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { AccessTokenGuard } from 'src/common/guard/accessTokenGuard';
import { UserId } from 'src/common/dacorators/user-id.dacorator';

@ApiTags('SETTINGS')
@ApiBearerAuth()
@UseGuards(AccessTokenGuard)
@Controller('/settings')
export class SettingsController {
  constructor(private readonly settingsService: SettingsService) {}

  @ApiOperation(API_OPERATIONS.SETTINGS.LIST)
  @Get('/page-list')
  async PageList(): Promise<any> {
    try {
      const result = await this.settingsService.pageList();
      return successResponse(MESSAGES.PAGES.PAGES_FETCHED, result);
    } catch (error) {
      throw new HttpException(error.message, error.status);
    }
  }

  @ApiOperation(API_OPERATIONS.SETTINGS.LIST)
  @Get('/page-detail/:pageId')
  async PageDetail(
    @Param('pageId', ParseIntPipe) pageId: number,
  ): Promise<any> {
    try {
      const result = await this.settingsService.pageDetail(pageId);
      return successResponse(MESSAGES.PAGES.PAGES_FETCHED, result);
    } catch (error) {
      throw new HttpException(error.message, error.status);
    }
  }

  @ApiOperation(API_OPERATIONS.SETTINGS.EDIT)
  @Put('/edit/:pageId')
  async editRewardCriteria(
    @Param('pageId', ParseIntPipe) pageId: number,
    @Body() payload: PageEditDto,
  ): Promise<any> {
    try {
      await this.settingsService.editPages(pageId, payload);

      return successResponse(MESSAGES.BANNERS.BANNERS_UPDATED, {});
    } catch (error) {
      throw new HttpException(error.message, error.status || 500);
    }
  }
  @ApiOperation(API_OPERATIONS.SETTINGS.CHANGE_PASSWORD)
  @Post('/change-password')
  async changePassword(
    @Body() body: ChangePasswordDto,
    @UserId() userId: any,
  ): Promise<any> {
    try {
      await this.settingsService.changePassword(body, userId);
      return successResponse(MESSAGES.ADMIN.PASSWORD_RESET_SUCCESSFULLY);
    } catch (error) {
      throw new HttpException(error.message, error.status);
    }
  }
  @ApiOperation(API_OPERATIONS.SETTINGS.GOOGLE_AUTHENTICATION)
  @Get('/google-authentication')
  async GoogleAuthentication(@UserId() userId: any): Promise<any> {
    try {
      const result = await this.settingsService.googleAuthentication(userId);
      return successResponse(
        MESSAGES.ADMIN.GET_GOOGLE_AUTH_SUCCESSFULLY,
        result,
      );
    } catch (error) {
      throw new HttpException(error.message, error.status);
    }
  }
  @ApiOperation(API_OPERATIONS.SETTINGS.GOOGLE_AUTHENTICATION)
  @Post('/update-2fa-google-auth')
  async Update2faGoogleAuth(
    @UserId() userId: any,
    @Body() body: Update2faDto,
  ): Promise<any> {
    try {
      const result = await this.settingsService.update2faGoogleAuth(
        userId,
        body,
      );
      return successResponse(result.message, {});
    } catch (error) {
      throw new HttpException(error.message, error.status);
    }
  }

  @ApiOperation(API_OPERATIONS.SETTINGS.GOOGLE_AUTHENTICATION)
  @Post('/verify-2fa-google-auth')
  async Verify2faGoogleAuth(
    @UserId() userId: any,
    @Body() body: Verify2faDto,
  ): Promise<any> {
    try {
      const result = await this.settingsService.verify2faGoogleAuth(
        userId,
        body,
      );
      return successResponse(result.message, {});
    } catch (error) {
      throw new HttpException(error.message, error.status);
    }
  }

  @ApiOperation(API_OPERATIONS.SETTINGS.UPDATE_MAINTENANCE_MODE)
  @Get('/get-maintenance-mode')
  async GetMaintenanceMode(
  ): Promise<any> {
    try {
      const result = await this.settingsService.getMaintenanceMode();
      return successResponse(MESSAGES.SETTINGS.MAINTENANCE_MODE_FETCHED, result);
    } catch (error) {
      throw new HttpException(error.message, error.status || 500);
    }
  }
  @Post('/update-maintenance-mode')
  async UpdateMaintenanceMode(
    @UserId() userId: any,
    @Body() body: UpdateMaintenanceModeDto,
  ): Promise<any> {
    try {
      const result = await this.settingsService.updateMaintenanceMode(
        body,
      );
      return successResponse(MESSAGES.SETTINGS.MAINTENANCE_MODE_UPDATED, {});
    } catch (error) {
      throw new HttpException(error.message, error.status);
    }
  }
}
