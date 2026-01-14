import * as COMMON_DTO from 'src/common/common.dto';
import { ApiProperty } from '@nestjs/swagger';
import * as CM from 'src/constants';
import { Type } from 'class-transformer';

export class GetParamsRequestDto extends COMMON_DTO.CommonPaginationRequestDto {}

export class UpdateStakeStatusDto {
  @ApiProperty({
    name: 'stakeId',
    description: 'Stake ID',
    required: true,
  })
  stakeId: number;
  
  @ApiProperty({
    name: 'status',
    description: 'Status',
    required: true,
    enum: CM.STATUS.STAKE_STATUS,
  })
  @Type(() => String)
  status: (typeof CM.STATUS.STAKE_STATUS)[keyof typeof CM.STATUS.STAKE_STATUS];
}
