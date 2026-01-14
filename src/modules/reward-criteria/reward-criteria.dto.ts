import {
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsNumber,
  IsOptional,
} from 'class-validator';
import * as COMMON_DTO from 'src/common/common.dto';
import { Type } from 'class-transformer';

export class DeleteCriteriaRequestDto {
  @Type(() => Number)
  @IsInt({ message: 'Criteria ID must be an integer' })
  criteriaId: number;
}

export class EditParamsRequestDto {
  @Type(() => Number)
  @IsInt({ message: 'Swap criteria ID must be an integer' })
  swapCriteriaId: number;

  @Type(() => Number)
  @IsInt({ message: 'Referal criteria Id must be an integer' })
  referalCriteriaId: number;
}

export class AddRewardCriteriaDto {
  @IsNotEmpty({ message: 'Criteria title is required' })
  @IsEnum(['self_swap', 'referral_swap'], {
    message: 'Criteria title must be either "self_swap" or "referral_swap"',
  })
  criteriaTitle: 'self_swap' | 'referral_swap';

  @IsNotEmpty({ message: 'Admin percentage is required' })
  @IsNumber()
  adminPercentage: number;

  @IsNotEmpty({ message: 'Swap referee percentage is required' })
  @IsNumber()
  swapRefereePercentage: number;

  @IsNotEmpty({ message: 'Swap admin percentage is required' })
  @IsNumber()
  swapAdminPercentage: number;

  @IsNotEmpty({ message: 'Referral percentage is required' })
  @IsNumber()
  referralPercentage: number;

  @IsNotEmpty({ message: 'Referee percentage is required' })
  @IsNumber()
  refereePercentage: number;
}

export class EditRewardCriteriaDto {
  @IsNotEmpty({ message: 'Swap referee percentage is required' })
  @IsNumber()
  swapRefereePercentage: number;

  @IsNotEmpty({ message: 'Swap admin percentage is required' })
  @IsNumber()
  swapAdminPercentage: number;

  @IsOptional()
  @IsNotEmpty({ message: 'Admin percentage is required' })
  @IsNumber()
  adminPercentage: number;

  @IsOptional()
  @IsNotEmpty({ message: 'Referral percentage is required' })
  @IsNumber()
  referralPercentage: number;

  @IsOptional()
  @IsNotEmpty({ message: 'Referee percentage is required' })
  @IsNumber()
  refereePercentage: number;
}

export enum RewardCriteriaEnum {
  SELF_SWAP = 'self_swap',
  REFERRAL_SWAP = 'referral_swap',
}

export class GetParamsRequestDto extends COMMON_DTO.CommonPaginationRequestDto {}
