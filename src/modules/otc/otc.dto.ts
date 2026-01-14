import { ApiProperty } from '@nestjs/swagger';
import { IsEnum, IsNotEmpty, IsNumber, IsOptional, IsString } from 'class-validator';

export enum OTC_STATUS {
  PENDING = 'pending',
  APPROVED = 'approved',
  REJECTED = 'rejected',
  COMPLETED = 'completed',
  CANCELLED = 'cancelled',
}

export enum TRANSACTION_TYPE {
  BUY = 'buy',
  SELL = 'sell',
}

export class CreateOtcDto {
  @ApiProperty({
    description: 'User ID who is creating the OTC order',
    example: 1,
  })
  @IsNotEmpty()
  @IsNumber()
  userId: number;

  @ApiProperty({
    description: 'Token symbol for the OTC transaction',
    example: 'BTC',
  })
  @IsNotEmpty()
  @IsString()
  tokenSymbol: string;

  @ApiProperty({
    description: 'Amount of tokens for the OTC transaction',
    example: 100.5,
  })
  @IsNotEmpty()
  @IsNumber()
  amount: number;

  @ApiProperty({
    description: 'Price per token',
    example: 50000,
  })
  @IsNotEmpty()
  @IsNumber()
  pricePerToken: number;

  @ApiProperty({
    description: 'Type of transaction (buy/sell)',
    enum: TRANSACTION_TYPE,
    example: 'buy',
  })
  @IsNotEmpty()
  @IsEnum(TRANSACTION_TYPE)
  transactionType: TRANSACTION_TYPE;

  @ApiProperty({
    description: 'Additional notes for the OTC order',
    example: 'Large volume order',
    required: false,
  })
  @IsOptional()
  @IsString()
  notes?: string;
}

export class UpdateOtcDto {
  @ApiProperty({
    description: 'Status of the OTC order',
    enum: OTC_STATUS,
    example: 'approved',
  })
  @IsOptional()
  @IsEnum(OTC_STATUS)
  status?: OTC_STATUS;

  @ApiProperty({
    description: 'Admin notes for the OTC order',
    example: 'Order approved after verification',
    required: false,
  })
  @IsOptional()
  @IsString()
  adminNotes?: string;
}

export class OtcFilterDto {
  @ApiProperty({
    description: 'Filter by status',
    enum: OTC_STATUS,
    required: false,
  })
  @IsOptional()
  @IsEnum(OTC_STATUS)
  status?: OTC_STATUS;

  @ApiProperty({
    description: 'Filter by transaction type',
    enum: TRANSACTION_TYPE,
    required: false,
  })
  @IsOptional()
  @IsEnum(TRANSACTION_TYPE)
  transactionType?: TRANSACTION_TYPE;

  @ApiProperty({
    description: 'Filter by token symbol',
    example: 'BTC',
    required: false,
  })
  @IsOptional()
  @IsString()
  tokenSymbol?: string;

  @ApiProperty({
    description: 'Search term',
    example: 'large order',
    required: false,
  })
  @IsOptional()
  @IsString()
  search?: string;
}

export class GetParamsRequestDto {
  @ApiProperty({
    description: 'Page number',
    example: 1,
  })
  @IsNotEmpty()
  @IsNumber()
  page: number;

  @ApiProperty({
    description: 'Number of items per page',
    example: 10,
  })
  @IsNotEmpty()
  @IsNumber()
  limit: number;
}

export class OtcResponseDto {
  @ApiProperty()
  id: number;

  @ApiProperty()
  userId: number;

  @ApiProperty()
  tokenSymbol: string;

  @ApiProperty()
  amount: number;

  @ApiProperty()
  pricePerToken: number;

  @ApiProperty()
  totalValue: number;

  @ApiProperty()
  transactionType: TRANSACTION_TYPE;

  @ApiProperty()
  status: OTC_STATUS;

  @ApiProperty()
  notes?: string;

  @ApiProperty()
  adminNotes?: string;

  @ApiProperty()
  createdAt: Date;

  @ApiProperty()
  updatedAt: Date;
} 