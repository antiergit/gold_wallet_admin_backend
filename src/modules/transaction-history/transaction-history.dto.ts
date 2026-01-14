import { TIME_PERIOD_NEW } from './../../constants/enums';
import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsEnum, IsOptional, IsString } from 'class-validator';
import * as CM from 'src/constants';
import * as COMMON_DTO from 'src/common/common.dto';
type TimePeriod =
  (typeof CM.STATUS.TIME_PERIOD_NEW)[keyof typeof CM.STATUS.TIME_PERIOD_NEW];

export class GetTransactionDto {
  @ApiProperty({
    name: 'type',
    description:
      'Enter the type of the transaction to get the particular result',
    required: false,
    example: ['buy', 'sell'],
    enum: CM.STATUS.TRANSACTION_TYPE,
    isArray: true,
  })
  @Type(() => String)
  type?: (typeof CM.STATUS.TRANSACTION_TYPE)[keyof typeof CM.STATUS.TRANSACTION_TYPE][];

  @ApiProperty({
    name: 'blockChainStatus',
    description:
      'Filter by one or more blockchain statuses. Allowed values: pending, failed, confirmed, processing',
    required: false,
    example: ['pending', 'confirmed'],
    enum: CM.STATUS.BLOCKCHAIN_STATUS,
    isArray: true,
  })
  @Type(() => String)
  blockChainStatus?: (typeof CM.STATUS.BLOCKCHAIN_STATUS)[keyof typeof CM.STATUS.BLOCKCHAIN_STATUS][];

  @IsOptional()
  @IsEnum(CM.STATUS.TIME_PERIOD_NEW, {
    message:
      'timePeriod must be one of the following: week, month, day, year, all',
  })
  @ApiProperty({
    name: 'timePeriod',
    description:
      'Enter the time period within which you will get the transactions',
    required: false,
    example: 'week',
    enum: CM.STATUS.TIME_PERIOD_NEW,
  })
  timePeriod?: TimePeriod;

  @IsOptional()
  @IsEnum(CM.COIN_FAMILY, {
    each: true,
    message: 'Select valid network(s) for transactions',
  })
  @ApiProperty({
    name: 'network',
    description:
      'Select one or more networks to filter transactions. Use a single value or an array.',
    example: [1,2,3,4],
    required: false,
    enum: CM.COIN_FAMILY,
    isArray: true,
  })
  @Type(() => Number)
  network?: (typeof CM.COIN_FAMILY)[keyof typeof CM.COIN_FAMILY][];

  @IsOptional()
  @IsString({ message: 'The toDate must be a string value.' })
  @ApiProperty({
    name: 'toDate',
    description:
      'Enter the end date to specify until when transaction data should be fetched.',
    example: '2024-10-23',
    required: false,
  })
  toDate?: string;

  @IsOptional()
  @IsString({ message: 'The fromDate must be a string value.' })
  @ApiProperty({
    name: 'fromDate',
    description:
      'Enter the start date to specify from when transaction data should be fetched.',
    example: '2024-10-01',
    required: false,
  })
  fromDate?: string;

  @ApiProperty({
    name: 'search',
    description: 'Enter search.',
    example: '',
    required: false,
  })
  @IsOptional()
  search?: string;

  @ApiProperty({
    name: 'sortDirection',
    description:
      'Sort direction for the activity logs. Can be either "ASC" for ascending or "DESC" for descending.',
    required: false,
    enum: ['ASC', 'DESC'],
  })
  @IsOptional()
  @IsEnum(['ASC', 'DESC'], {
    message: 'Type must be either ASC or DESC',
  })
  orderBy?: 'ASC' | 'DESC';

  @ApiProperty({
    name: 'sortingField',
    description: 'Specify the field to sort the transactions by.',
    example: 'created_at',
    required: false,
    enum: ['created_at', 'fiat_value', 'amount'],
  })
  @IsOptional()
  @IsEnum(['created_at', 'fiat_value', 'amount'], {
    message: 'Sorting field must be either created_at or fiat_value or amount',
  })
  sortingField?: 'created_at' | 'fiat_value' | 'amount';

  @ApiProperty({
    name: 'searchField',
    description: 'Specify the field to apply search on.',
    example: 'from_adrs',
    required: false,
    enum: ['from_adrs', 'to_adrs'],
  })
  @IsOptional()
  @IsEnum(['from_adrs', 'to_adrs'], {
    message: 'Search field must be either from_adrs or to_adrs',
  })
  searchField?: 'from_adrs' | 'to_adrs';

  @ApiProperty({
    name: 'pageType',
    description: 'Enter the page type to get the particular result',
    example: 'coin_token',
    required: false,
  })
  @IsOptional()
  @IsEnum(['crypto', 'nft', 'ledger'], {
    message: 'Page type must be either coin_token or nft or ledger',
  })
  pageType?: string;
}

export class DownloadCsvFile extends GetTransactionDto {
  @ApiProperty({
    name: 'address',
    description: 'Enter the wallet address of the user.',
    example: '0xa38b2ef1a4247fd7ba29830d33dd11a5ddeac285',
    required: false,
  })
  @IsOptional()
  @IsString({ message: 'The address must be a string value.' })
  address?: string;
}

export class GetParamsRequestDto extends COMMON_DTO.CommonPaginationRequestDto {}
