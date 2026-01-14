import { ApiProperty } from '@nestjs/swagger';
import { IsEnum, IsNotEmpty, IsNumber, IsOptional, IsString } from 'class-validator';

export enum STO_STATUS {
  ACTIVE = 'active',
  INACTIVE = 'inactive',
  COMPLETED = 'completed',
  CANCELLED = 'cancelled',
}

export class CreateStoDto {
  @ApiProperty({
    description: 'Name of the STO',
    example: 'Gold Pay Security Token',
  })
  @IsNotEmpty()
  @IsString()
  name: string;

  @ApiProperty({
    description: 'Symbol of the STO token',
    example: 'GPST',
  })
  @IsNotEmpty()
  @IsString()
  symbol: string;

  @ApiProperty({
    description: 'Total supply of the STO',
    example: 1000000,
  })
  @IsNotEmpty()
  @IsNumber()
  totalSupply: number;

  @ApiProperty({
    description: 'Price per token for the STO',
    example: 10.5,
  })
  @IsNotEmpty()
  @IsNumber()
  pricePerToken: number;

  @ApiProperty({
    description: 'Minimum investment amount',
    example: 1000,
  })
  @IsNotEmpty()
  @IsNumber()
  minInvestment: number;

  @ApiProperty({
    description: 'Maximum investment amount',
    example: 100000,
  })
  @IsNotEmpty()
  @IsNumber()
  maxInvestment: number;

  @ApiProperty({
    description: 'Start date of the STO',
    example: '2024-01-01',
  })
  @IsNotEmpty()
  @IsString()
  startDate: string;

  @ApiProperty({
    description: 'End date of the STO',
    example: '2024-12-31',
  })
  @IsNotEmpty()
  @IsString()
  endDate: string;

  @ApiProperty({
    description: 'Description of the STO',
    example: 'Security token offering for Gold Pay platform',
  })
  @IsNotEmpty()
  @IsString()
  description: string;

  @ApiProperty({
    description: 'Status of the STO',
    enum: STO_STATUS,
    example: 'active',
  })
  @IsOptional()
  @IsEnum(STO_STATUS)
  status?: STO_STATUS;
}

export class UpdateStoDto {
  @ApiProperty({
    description: 'Status of the STO',
    enum: STO_STATUS,
    example: 'active',
  })
  @IsOptional()
  @IsEnum(STO_STATUS)
  status?: STO_STATUS;

  @ApiProperty({
    description: 'Updated description of the STO',
    example: 'Updated description',
    required: false,
  })
  @IsOptional()
  @IsString()
  description?: string;
}

export class StoFilterDto {
  @ApiProperty({
    description: 'Filter by status',
    enum: STO_STATUS,
    required: false,
  })
  @IsOptional()
  @IsEnum(STO_STATUS)
  status?: STO_STATUS;

  @ApiProperty({
    description: 'Search term',
    example: 'Gold Pay',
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

export class StoResponseDto {
  @ApiProperty()
  id: number;

  @ApiProperty()
  name: string;

  @ApiProperty()
  symbol: string;

  @ApiProperty()
  totalSupply: number;

  @ApiProperty()
  pricePerToken: number;

  @ApiProperty()
  minInvestment: number;

  @ApiProperty()
  maxInvestment: number;

  @ApiProperty()
  startDate: string;

  @ApiProperty()
  endDate: string;

  @ApiProperty()
  description: string;

  @ApiProperty()
  status: STO_STATUS;

  @ApiProperty()
  createdAt: Date;

  @ApiProperty()
  updatedAt: Date;
} 