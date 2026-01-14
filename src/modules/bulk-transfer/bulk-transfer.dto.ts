import { IsString, IsNumber, IsArray, IsOptional, IsEnum, IsDateString } from 'class-validator';
import { CommonPaginationRequestDto } from 'src/common/common.dto';

export class GetParamsRequestDto extends CommonPaginationRequestDto {}

export class BulkTransferListDto extends GetParamsRequestDto {
  @IsOptional()
  @IsString()
  search?: string;
}

export class BulkTransferHistoryDto extends GetParamsRequestDto {
  @IsNumber()
  bulk_transfer_id: number;
}

export class BulkTransferItemDto {
  @IsNumber()
  id: number;

  @IsString()
  address: string;

  @IsNumber()
  amount: number;

  @IsOptional()
  @IsString()
  tx_hash?: string;

  @IsDateString()
  created_at: string;

  @IsDateString()
  updated_at: string;
}

export class BulkTransferResponseDto {
  @IsNumber()
  id: number;

  @IsString()
  total_amount: string;

  @IsNumber()
  total_addresses: number;

  @IsNumber()
  total_items: number; // total_addresses - completed_items - failed_items - pending_items

  @IsString()
  fee: string;

  @IsDateString()
  created_at: string;

  @IsDateString()
  updated_at: string;

  @IsOptional()
  @IsArray()
  items?: BulkTransferItemDto[];
}
