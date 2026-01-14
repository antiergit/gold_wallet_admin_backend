import { IsEnum, IsInt, IsOptional } from 'class-validator';
import * as COMMON_DTO from 'src/common/common.dto';
import { Type } from 'class-transformer';
import * as CM from 'src/constants';
import { ApiProperty } from '@nestjs/swagger';
import { HEALTH_STATUS } from 'src/constants/enums';

export class BannersIdDto {
  @Type(() => Number)
  @IsInt({ message: CM.SWAGGER_MESSAGES.BANNER_ID })
  bannerId: number;
}

export class GetBlockchainDto {
  @IsOptional()
  @IsEnum(HEALTH_STATUS, {
    each: true,
    message: CM.SWAGGER_MESSAGES.HEALTH_STATUS,
  })
  @ApiProperty(CM.API_PROPERTIES.USERS.HEALTH_STATUS)
  @Type(() => String)
  healthStatus?: HEALTH_STATUS;
}

export class GetParamsRequestDto extends COMMON_DTO.CommonPaginationRequestDto {}
