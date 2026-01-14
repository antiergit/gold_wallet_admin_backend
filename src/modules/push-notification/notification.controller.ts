import {
  Body,
  Controller,
  Get,
  HttpException,
  Param,
  Post,
  Res,
  UseGuards,
  HttpStatus,
  Delete,
} from '@nestjs/common';
import { NotificationService } from './notification.service';
import {
  CreateDto,
  DownloadHistoryDto,
  GetParamsRequestDto,
  ListFilterDto,
  NotificationHistoryDto,
  UserListDto,
  DeleteNotificationDto,
  DeleteMultipleNotificationsDto,
  DeleteNotificationHistoryDto,
  DeleteMultipleNotificationHistoryDto,
} from './notification.dto';
import { successResponse } from 'src/helpers/responseHandler';
import { API_OPERATIONS, MESSAGES } from 'src/constants';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { AccessTokenGuard } from 'src/common/guard/accessTokenGuard';
import { Response } from 'express';

@ApiTags('PUSH-NOTIFICATION')
@ApiBearerAuth()
@UseGuards(AccessTokenGuard)
@Controller('/notification')
export class NotificationController {
  constructor(private readonly notificationService: NotificationService) {}

  @ApiOperation(API_OPERATIONS.PUSH_NOTIFICATION.USERS_LIST)
  @Post('/users-list/:page/:limit')
  async getUsersList(
    @Param() param: GetParamsRequestDto,
    @Body() body: ListFilterDto,
  ): Promise<any> {
    try {
      const result = await this.notificationService.getUsersList(param, body);
      return successResponse(MESSAGES.PUSH_NOTIFICATION.USERS_FETCHED, result);
    } catch (error) {
      throw new HttpException(error.message, error.status);
    }
  }

  @ApiOperation(API_OPERATIONS.PUSH_NOTIFICATION.CREATE_NOTIFICATION)
  @Post('/create')
  async createNotification(@Body() body: CreateDto): Promise<any> {
    try {
      await this.notificationService.createNotifications(body);
      return successResponse(
        MESSAGES.PUSH_NOTIFICATION.NOTIFICATION_CREATED,
        {},
      );
    } catch (error) {
      throw new HttpException(error.message, error.status);
    }
  }

  @ApiOperation(API_OPERATIONS.PUSH_NOTIFICATION.NOTIFICATIONS_HISTORY)
  @Post('/list/:page/:limit')
  async notificationHistory(
    @Param() param: GetParamsRequestDto,
    @Body() payload: NotificationHistoryDto,
  ): Promise<any> {
    try {
      const result = await this.notificationService.notificationsHistory(
        param,
        payload,
      );
      return successResponse(
        MESSAGES.PUSH_NOTIFICATION.NOTIFICATION_HISTORY,
        result,
      );
    } catch (error) {
      throw new HttpException(error.message, error.status);
    }
  }

  @ApiOperation(API_OPERATIONS.PUSH_NOTIFICATION.NOTIFICATIONS_HISTORY)
  @Get('/history/:notificationId/:page/:limit')
  async getNotificationUserHistory(@Param() param: UserListDto): Promise<any> {
    try {
      const result =
        await this.notificationService.getNotificationUserHistory(param);
      return successResponse(
        MESSAGES.PUSH_NOTIFICATION.NOTIFICATION_HISTORY,
        result,
      );
    } catch (error) {
      throw new HttpException(error.message, error.status);
    }
  }

  @ApiOperation(API_OPERATIONS.PUSH_NOTIFICATION.DOWNLOAD_CSV)
  @Post('download')
  async downloadUsersExcel(
    @Body() body: DownloadHistoryDto,
    @Res() res: Response,
  ): Promise<void> {
    try {
      const workbook = await this.notificationService.notificationDownloads(body);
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
      throw new HttpException(error.message, error.status);
    }
  }

  @ApiOperation({ description: 'Delete a single notification history (message)' })
  @Delete('/history/delete')
  async deleteNotificationHistory(@Body() body: DeleteNotificationHistoryDto): Promise<any> {
    try {
      await this.notificationService.deleteNotificationHistory(body);
      return successResponse('Notification history deleted successfully', {});
    } catch (error) {
      throw new HttpException(error.message, error.status);
    }
  }
}
