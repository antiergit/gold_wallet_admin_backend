import { ApiProperty } from '@nestjs/swagger';
import { IsEnum, IsOptional, IsString } from 'class-validator';
import { Type } from 'class-transformer';
import * as CM from 'src/constants';

export class GetNftListDto {
  @IsOptional()
  @IsEnum(CM.STATUS.BLOCK_CHAIN_STATUS, {
    each: true,
    message: 'status must be one of the following: confirmed, failed, pending',
  })
  @ApiProperty({
    name: 'blockchainStatus',
    description:
      'enter the blockchain status to get the transactions related to that status',
    required: false,
    enum: CM.STATUS.BLOCK_CHAIN_STATUS,
    isArray: true,
    example: ['confirmed', 'pending', 'failed'],
  })
  @Type(() => String)
  blockchainStatus?: (typeof CM.STATUS.BLOCK_CHAIN_STATUS)[keyof typeof CM.STATUS.BLOCK_CHAIN_STATUS][];

  @IsOptional()
  @IsEnum(CM.STATUS.NFT_TYPE, {
    each: true,
    message: 'nftType must be correct',
  })
  @ApiProperty({
    name: 'nftType',
    description:
      'Enter the nftType of the transaction to get the particular result',
    required: false,
    example: ['erc721', 'erc1155'],
    enum: CM.STATUS.NFT_TYPE,
    isArray: true,
  })
  @Type(() => String)
  nftType?: (typeof CM.STATUS.NFT_TYPE)[keyof typeof CM.STATUS.NFT_TYPE][];

  @ApiProperty({
    name: 'search',
    description: 'Enter search.',
    example: '',
    required: false,
  })
  @IsOptional()
  search?: string;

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
    enum: ['created_at', 'coin_id', 'amount'],
  })
  @IsOptional()
  @IsEnum(['created_at', 'coin_id', 'amount'], {
    message: 'Sorting field must be either created_at or coin_id or amount',
  })
  sortingField?: 'created_at' | 'coin_id' | 'amount';
}

export class DownloadCsvFile extends GetNftListDto {}
