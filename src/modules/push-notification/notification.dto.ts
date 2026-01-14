import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsArray,
  ArrayNotEmpty,
  IsString,
  IsIn,
  IsOptional,
  IsInt,
  IsNumber,
  IsNotEmpty,
} from 'class-validator';
import * as COMMON_DTO from 'src/common/common.dto';
import * as CM from 'src/constants';

export class ListFilterDto {
  @ApiProperty(CM.API_PROPERTIES.USERS.REQUEST_TYPE)
  @IsString()
  @IsIn(['ALL', 'SELECT'], {
    message: CM.SWAGGER_MESSAGES.REWARD_REQUEST_TYPE,
  })
  requestType: string;

  @ApiProperty(CM.API_PROPERTIES.USERS.USER_IDS)
  @IsOptional()
  @IsArray()
  @IsString({ each: true, message: CM.SWAGGER_MESSAGES.USER_ID })
  userIds: string[];

  @ApiProperty(CM.API_PROPERTIES.USERS.SEARCH)
  @IsOptional()
  search?: string;

  @ApiProperty(CM.API_PROPERTIES.USERS.TO_DATE)
  @IsOptional()
  @IsString({ message: CM.SWAGGER_MESSAGES.TO_DATE })
  toDate?: string;

  @ApiProperty(CM.API_PROPERTIES.USERS.FROM_DATE)
  @IsOptional()
  @IsString({ message: CM.SWAGGER_MESSAGES.FROM_DATE })
  fromDate?: string;
}

export class CreateDto {
  @ApiProperty(CM.API_PROPERTIES.USERS.REQUEST_TYPE)
  @IsString()
  @IsIn(['ALL', 'SELECT'], {
    message: CM.SWAGGER_MESSAGES.REWARD_REQUEST_TYPE,
  })
  requestType: string;

  @ApiProperty(CM.API_PROPERTIES.USERS.USER_IDS)
  @IsOptional()
  @IsArray()
  @ArrayNotEmpty({ message: CM.SWAGGER_MESSAGES.USER_ID_ARRAY })
  @IsString({ each: true })
  userIds: string[];

  @ApiProperty(CM.API_PROPERTIES.USERS.TITLE)
  @IsOptional()
  @IsString({ message: CM.SWAGGER_MESSAGES.TITLE })
  title?: string;

  @ApiProperty(CM.API_PROPERTIES.USERS.MESSAGE)
  @IsOptional()
  @IsString({ message: CM.SWAGGER_MESSAGES.MESSAGE })
  message?: string;
}

export class DeleteNotificationDto {
  @ApiProperty({
    description: 'Notification ID to delete',
    example: 1,
    type: Number,
  })
  @Type(() => Number)
  @IsInt({ message: 'Notification ID must be an integer' })
  @IsNotEmpty({ message: 'Notification ID is required' })
  notificationId: number;
}

export class DeleteMultipleNotificationsDto {
  @ApiProperty({
    description: 'Array of notification IDs to delete',
    example: [1, 2, 3],
    type: [Number],
  })
  @IsArray()
  @ArrayNotEmpty({ message: 'At least one notification ID is required' })
  @IsNumber({}, { each: true, message: 'Each notification ID must be a number' })
  notificationIds: number[];
}

export class DeleteNotificationHistoryDto {
  @ApiProperty({
    description: 'Message ID to delete from history',
    example: 1,
    type: Number,
  })
  @Type(() => Number)
  @IsInt({ message: 'Message ID must be an integer' })
  @IsNotEmpty({ message: 'Message ID is required' })
  messageId: number;
}

export class DeleteMultipleNotificationHistoryDto {
  @ApiProperty({
    description: 'Array of message IDs to delete from history',
    example: [1, 2, 3],
    type: [Number],
  })
  @IsArray()
  @ArrayNotEmpty({ message: 'At least one message ID is required' })
  @IsNumber({}, { each: true, message: 'Each message ID must be a number' })
  messageIds: number[];
}

export class DownloadHistoryDto {
  @ApiProperty(CM.API_PROPERTIES.USERS.SEARCH)
  @IsOptional()
  search?: string;

  @ApiProperty(CM.API_PROPERTIES.USERS.TO_DATE)
  @IsOptional()
  @IsString({ message: CM.SWAGGER_MESSAGES.TO_DATE })
  toDate?: string;

  @ApiProperty(CM.API_PROPERTIES.USERS.FROM_DATE)
  @IsOptional()
  @IsString({ message: CM.SWAGGER_MESSAGES.FROM_DATE })
  fromDate?: string;
}

export class GetParamsRequestDto extends COMMON_DTO.CommonPaginationRequestDto {}
export class UserListDto extends COMMON_DTO.CommonPaginationRequestDto {
  @Type(() => Number)
  @IsInt({ message: 'Notification ID must be an integer' })
  notificationId: number;
}
export class NotificationHistoryDto extends ListFilterDto {}

export interface BuildOrderQuery {
  order?: string;
  dateOrder?: boolean;
}
