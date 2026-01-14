import { ApiProperty } from '@nestjs/swagger';
import {
  IsArray,
  ArrayNotEmpty,
  IsString,
  IsIn,
  IsOptional,
} from 'class-validator';
import * as COMMON_DTO from 'src/common/common.dto';
import * as CM from 'src/constants';

export class RewardApproveRejectDto {
  // @ApiProperty(CM.API_PROPERTIES.USERS.REWARD_REQUEST_IDS)
  @IsArray()
  @ArrayNotEmpty()
  @IsString({ each: true })
  rewardRequestIds: string[];

  @ApiProperty(CM.API_PROPERTIES.USERS.REWARD_STATUS)
  @IsString()
  @IsIn(['approved', 'rejected'], {
    message: CM.SWAGGER_MESSAGES.REWARD_STATUS,
  })
  status: string;

  @ApiProperty(CM.API_PROPERTIES.USERS.REQUEST_TYPE)
  @IsString()
  @IsIn(['ALL', 'SELECT'], {
    message: CM.SWAGGER_MESSAGES.REWARD_REQUEST_TYPE,
  })
  requestType: string;

  @ApiProperty(CM.API_PROPERTIES.USERS.DATE_TIME)
  @IsOptional()
  @IsString({ message: CM.SWAGGER_MESSAGES.DATE_TIME })
  dateTime?: string;
}

export class ListFilterDto {
  @ApiProperty(CM.API_PROPERTIES.USERS.SEARCH)
  @IsOptional()
  search?: string;
}

export class GetParamsRequestDto extends COMMON_DTO.CommonPaginationRequestDto {}
