import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsEnum, IsNotEmpty, IsOptional, IsString } from 'class-validator';
import * as CM from 'src/constants';
import {
  COIN_NETWORKS,
  ORDER_OPTION,
  ORDER_TYPE,
  TRANSACTION_COUNT,
  TRANSACTION_TYPE,
  WITHDARAW_TYPE_ENUM,
} from 'src/constants/enums';
import * as COMMON_DTO from 'src/common/common.dto';
import { COIN_FAMILY } from 'src/constants';
export enum WithdrawTypeEnum {
  INTERNAL = 'internalwithdraw',
  EXTERNAL = 'externalwithdraw',
}
type TimePeriodNew =
  (typeof CM.STATUS.TIME_PERIOD_NEW)[keyof typeof CM.STATUS.TIME_PERIOD_NEW];
export class UserIdDto {
  @ApiProperty(CM.API_PROPERTIES.USERS.USER_ID)
  @IsNotEmpty({ message: CM.SWAGGER_MESSAGES.USER_ID })
  userId: number;
}

export class GetUserDetailsDto extends UserIdDto {
  @ApiProperty(CM.API_PROPERTIES.USERS.ADDRESS)
  @IsOptional()
  @IsString({ message: CM.SWAGGER_MESSAGES.ADDRESS })
  address?: string;
}

export class GetAssetsDto extends UserIdDto {
  @IsOptional()
  @IsEnum(COIN_FAMILY, {
    each: true,
    message: CM.SWAGGER_MESSAGES.NETWORKS,
  })
  @ApiProperty(CM.API_PROPERTIES.USERS.NETWORK)
  @Type(() => Number)
  network?: number;
}

export class GetMultichainDto extends GetAssetsDto {
  @ApiProperty(CM.API_PROPERTIES.USERS.SEARCH)
  @IsOptional()
  search?: string;
}

export class BaseFilterDto {
  @IsOptional()
  @IsEnum(COIN_NETWORKS, {
    each: true,
    message: 'Select valid network(s) for transactions',
  })
  @ApiProperty({
    name: 'network',
    description:
      'Select one or more networks to filter transactions. Use a single value or an array.',
    example: [2, 5],
    required: false,
    enum: COIN_FAMILY,
    isArray: true,
  })
  @Type(() => Number)
    network?: (typeof COIN_FAMILY)[keyof typeof COIN_FAMILY][];

  @ApiProperty(CM.API_PROPERTIES.USERS.TO_DATE)
  @IsOptional()
  @IsString({ message: CM.SWAGGER_MESSAGES.TO_DATE })
  toDate?: string;

  @ApiProperty(CM.API_PROPERTIES.USERS.FROM_DATE)
  @IsOptional()
  @IsString({ message: CM.SWAGGER_MESSAGES.FROM_DATE })
  fromDate?: string;
}

export class PaginationDto {
  @ApiProperty(CM.API_PROPERTIES.USERS.ORDER)
  @IsOptional()
  @IsEnum(ORDER_TYPE, {
    message: CM.SWAGGER_MESSAGES.ORDER_TYPE,
  })
  order?: ORDER_TYPE;

  @ApiProperty(CM.API_PROPERTIES.USERS.DATE_ORDER)
  @IsOptional()
  @IsEnum(ORDER_OPTION, {
    message: CM.SWAGGER_MESSAGES.ORDER_OPTION,
  })
  dateOrder?: ORDER_OPTION;
}

export class GetUsersDetailsDto extends BaseFilterDto {
  @ApiProperty(CM.API_PROPERTIES.USERS.SEARCH)
  @IsOptional()
  search?: string;

  @ApiProperty(CM.API_PROPERTIES.USERS.TRANSACTION_COUNT)
  @IsOptional()
  @IsEnum(TRANSACTION_COUNT, {
    each: true,
    message: CM.SWAGGER_MESSAGES.TRANSACTION_COUNT,
  })
  transactionCount?: TRANSACTION_COUNT;
}

export class RewardCountDto extends UserIdDto {}

export class RewardDetailDto extends UserIdDto {
  @ApiProperty(CM.API_PROPERTIES.USERS.REWARD_DETAIL)
  @IsOptional()
  transaction?: string;
}

export class ReferralUserDto extends UserIdDto {}

export class UsersTransactionDto extends GetAssetsDto {
  @ApiProperty(CM.API_PROPERTIES.USERS.TRANSACTION_TYPE)
  @IsOptional()
  transactionType?: string;

  @ApiProperty(CM.API_PROPERTIES.USERS.ASSET)
  @IsOptional()
  @IsString({ message: 'The asset must be a string value.' })
  asset?: string;

  @ApiProperty(CM.API_PROPERTIES.USERS.TRANSACTION)
  @IsOptional()
  @IsEnum(TRANSACTION_TYPE, {
    each: true,
    message: CM.SWAGGER_MESSAGES.TRANSACTION,
  })
  transaction?: TRANSACTION_TYPE[];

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

  @ApiProperty(CM.API_PROPERTIES.USERS.ADDRESS)
  @IsOptional()
  @IsString({ message: CM.SWAGGER_MESSAGES.ADDRESS })
  address?: string;

  @ApiProperty(CM.API_PROPERTIES.USERS.WITHDRAW_TYPE)
  @IsOptional()
  @IsEnum(WithdrawTypeEnum, {
    each: true,
    message: CM.SWAGGER_MESSAGES.WITHDRAW_TYPE,
  })
  withdrawType?: WithdrawTypeEnum[];
}

export class UsersDownloadDto extends BaseFilterDto {
  @ApiProperty({
    name: 'timePeriod',
    description:
      'Enter the time period within which you will get the transactions',
    required: false,
    example: 'week',
    enum: CM.STATUS.TIME_PERIOD_NEW,
  })
  timePeriod?: TimePeriodNew;

  @ApiProperty(CM.API_PROPERTIES.USERS.SEARCH)
  @IsOptional()
  search?: string;
}

export class GetParamsRequestDto extends COMMON_DTO.CommonPaginationRequestDto {}

export interface CoinsDTO {
  coin_family: string;
  is_token: number;
  coin_image: string;
  coin_name: string;
  token_standard: string | null;
  coins_markets: number;
}

export interface UsersDTO {
  wallet_name: string;
  evm_portfolio_bal: number;
}

export interface BuildOrderQuery {
  order?: string;
  dateOrder?: boolean;
}

export interface WalletDTO {
  user_id: number;
  balance: string;
  wallet_name: string;
  wallet_address: string;
  users: UsersDTO;
  coins: CoinsDTO;
}

export interface WalletDetailsResultDTO {
  wallet: WalletDTO;
  totalBalance: number;
  evmPortfolioBal: number;
}

export interface FetchWalletDetailsResponseDTO {
  nonTokenResults: WalletDetailsResultDTO[];
  tokenResults: WalletDetailsResultDTO[];
}

export interface TransactionTypeFilter {
  transactionType?:
    | 'sendRecieve'
    | 'onChainSwap'
    | 'crossChainSwap'
    | 'buySell';
}
