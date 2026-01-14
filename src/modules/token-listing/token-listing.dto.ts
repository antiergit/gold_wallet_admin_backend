import { ApiProperty, PickType } from '@nestjs/swagger';
import { GetTransactionDto } from '../transaction-history/transaction-history.dto';
import {
  IsArray,
  IsEnum,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  Min,
} from 'class-validator';
import { COIN_FAMILY } from 'src/constants';

export class TokenListingFilterDto extends PickType(GetTransactionDto, [
  'search',
  'network',
] as const) {
  @IsOptional()
  @IsEnum([0, 1])
  @ApiProperty({
    name: 'isToken',
    description:
      'Indicates whether the item is a token. 1 for true, 0 for false, can be empty (null or undefined)',
    required: false,
    example: 1,
    enum: [0, 1],
  })
  isToken?: 0 | 1 | null;

  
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
  sortDirection?: 'ASC' | 'DESC';
}

export class DeleteTokenDto extends PickType(TokenListingFilterDto, [
  'isToken',
] as const) {
  @IsNotEmpty()
  @IsArray()
  @IsNumber({}, { each: true })
  @ApiProperty({
    name: 'coinIds',
    description: 'Enter an array of coinIds of the Tokens to delete',
    required: true,
    example: [5, 10, 15],
  })
  coinIds: number[];

  @ApiProperty({
    description: 'The type of request, must be "ALL"',
    enum: ['ALL'],
  })
  @IsOptional()
  @IsString()
  @IsEnum(['ALL'], {
    message: 'Request type must be either ALL,',
  })
  requestType?: string;
}

export class AddNewTokenDto {
  @IsEnum(COIN_FAMILY)
  @ApiProperty({
    enum: COIN_FAMILY,
    description: 'Select one of the supported networks.',
    required: false,
    example: '1',
    enumName: 'COIN_FAMILY',
  })
  network: number;

  @IsNotEmpty()
  @IsString()
  @ApiProperty({
    name: 'contractAddress',
    description: 'Enter the contact Address so that you can make the new token',
    required: true,
    example: 'Ox2093209faldsfasdfvadlfadsjfsaf',
  })
  contractAddress: string;

  @IsNotEmpty()
  @IsString()
  @ApiProperty({
    name: 'tokenName',
    description: 'Enter the name of the token so that you can add new token',
    required: true,
    example: 'rana',
  })
  tokenName: string;

  @IsNotEmpty()
  @IsString()
  @ApiProperty({
    name: 'tokenSymbol',
    description: 'Enter the symbol of the token so that you can add new token',
    required: true,
    example: 'rana',
  })
  tokenSymbol: string;

  @IsNotEmpty()
  @IsNumber()
  @ApiProperty({
    name: 'decimals',
    description:
      'Enter the decimals of the token so that you can add new token',
    required: true,
    example: 23,
  })
  decimals: number;

  @IsNotEmpty()
  @IsNumber()
  @ApiProperty({
    name: 'cmc_id',
    description:
      'Enter the cmc_id of the token so that you can add new token',
    required: true,
    example: 1027,
  })
  // @Min(1, { message: 'cmc_id must be a positive number greater than 0' })
  cmc_id: number;

  @IsOptional()
  @IsString()
  @ApiProperty({
    name: 'tokenIcon',
    description: 'Enter the Icon for the token',
    required: true,
    example:
      'https://assets-cdn.trustwallet.com/blockchains/smartchain/info/logo.png',
  })
  tokenIcon: string;

  @IsOptional()
  @IsNumber()
  @ApiProperty({
    name: 'is_default',
    description: 'Enter the is_default of the token',
    required: true,
    example: 1,
  })
  is_default: number;
}

export class SearchTokenDto extends PickType(AddNewTokenDto, [
  'network',
  'contractAddress',
] as const) {}

export interface UpdateCoinMarketsInterface {
  coin_id: number;
  coin_name: string;
  coin_symbol: string;
  coin_family: number;
  cmc_id: number;
  fiat_currency: string;
  current_price: number;
  market_cap_rank: number;
  circulating_supply: number;
  total_supply: number;
  price_change_24h: number;
  price_change_percentage_24h: number;
  price_change_percentage_7d: number;
  price_change_percentage_30d: number;
  market_cap: number;
  high_24h: number;
  low_24h: number;
  volume_24h: number;
  price_source: string;
}
