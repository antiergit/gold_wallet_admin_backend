import { IsInt, IsNotEmpty, IsString, IsUrl, IsIn } from 'class-validator';
import * as COMMON_DTO from 'src/common/common.dto';
import { Type } from 'class-transformer';
import { ApiProperty, PartialType, PickType } from '@nestjs/swagger';
import * as CM from 'src/constants';
import { GetTransactionDto } from '../transaction-history/transaction-history.dto';
type TimePeriod =
  (typeof CM.STATUS.TIME_PERIOD_NEW)[keyof typeof CM.STATUS.TIME_PERIOD_NEW];
export class BannersIdDto {
  @Type(() => Number)
  @IsInt({ message: CM.SWAGGER_MESSAGES.BANNER_ID })
  bannerId: number;
}

export class CreateBannerDto {
  @ApiProperty(CM.API_PROPERTIES.USERS.TITLE)
  @IsNotEmpty({ message: CM.SWAGGER_MESSAGES.EMPTY.TITLE })
  @IsString({ message: CM.SWAGGER_MESSAGES.TITLE })
  title: string;

  @ApiProperty(CM.API_PROPERTIES.USERS.LINK)
  @IsNotEmpty({ message: CM.SWAGGER_MESSAGES.EMPTY.LINK })
  @IsUrl({}, { message: CM.SWAGGER_MESSAGES.LINK })
  link: string;

  @ApiProperty(CM.API_PROPERTIES.USERS.IMAGE)
  @IsNotEmpty({ message: CM.SWAGGER_MESSAGES.EMPTY.IMAGE })
  image: string;

  @ApiProperty(CM.API_PROPERTIES.USERS.TYPE)
  @IsNotEmpty({ message: CM.SWAGGER_MESSAGES.EMPTY.TYPE })
  @IsString({ message: CM.SWAGGER_MESSAGES.EMPTY.TYPE })
  type: string;
}

export class GetParamsRequestDto extends COMMON_DTO.CommonPaginationRequestDto {}

export class BannersEditDto extends PartialType(CreateBannerDto) {
  @IsString()
  @IsIn(['active', 'inactive'], {
    message: CM.SWAGGER_MESSAGES.STATUS,
  })
  status: string;
}

export class RecentTransactionsDto extends PickType(
  GetTransactionDto,
  [] as const,
) {
  @ApiProperty({
    name: 'timePeriod',
    description:
      'Enter the time period within which you will get the transactions',
    required: false,
    example: '1-week',
    enum: CM.STATUS.TIME_PERIOD_NEW,
  })
  timePeriod?: TimePeriod;
}

export class GetTransactionDataDto2 {
  filter: 'day' | 'yesterday' | 'week' | 'month' | 'year' | 'all';
}

export class GetTransactionDataDto extends PickType(GetTransactionDto, [
  'toDate',
  'fromDate',
  'type',
  'network',
] as const) {
  @ApiProperty({
    name: 'timePeriod',
    description:
      'Enter the time period within which you will get the transactions',
    required: false,
    example: '1-week',
    enum: CM.STATUS.TIME_PERIOD_NEW,
  })
  timePeriod?: TimePeriod;
}

export class GetNewlyAddedUserFilter extends PickType(GetTransactionDto, [
  'toDate',
  'fromDate',
] as const) {
  @ApiProperty({
    description: 'Interval for newly added users (e.g., Day, Month, Year)',
    enum: ['Day', 'Month', 'Year'],
    example: 'Day',
  })
  interval: 'Day' | 'Month' | 'Year';

  @ApiProperty({
    description:
      'Filter for user activity (e.g., today, yesterday, oneWeek, etc.)',
    enum: ['today', 'yesterday', 'oneWeek', 'oneMonth', 'oneYear', 'all'],
    example: 'today',
  })
  filterUnique:
    | 'today'
    | 'yesterday'
    | 'oneWeek'
    | 'oneMonth'
    | 'oneYear'
    | 'all';
}
