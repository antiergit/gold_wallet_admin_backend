import { ApiProperty, PickType } from '@nestjs/swagger';
import { GetTransactionDto } from '../transaction-history/transaction-history.dto';
import * as CM from 'src/constants';
import { Type } from 'class-transformer';
import { IsEnum, IsOptional } from 'class-validator';

export class RewardFilterDto extends PickType(GetTransactionDto, [
  'search',
  'fromDate',
  'toDate',
] as const) {
  @IsOptional()
  @IsEnum(CM.STATUS.REWARD_STATUS, {
    each: true,
    message: 'Select valid status(s) for transactions',
  })
  @ApiProperty({
    name: 'status',
    description:
      'Select one or more networks to filter transactions. Use a single value or an array.',
    example: [1, 2, 3],
    required: false,
    enum: CM.STATUS.REWARD_STATUS,
    isArray: true,
  })
  @Type(() => Number)
  status?: (typeof CM.STATUS.REWARD_STATUS)[keyof typeof CM.STATUS.REWARD_STATUS][];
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
export interface RewardInsightResult {
  total_rewards_distributed?: number;
  total_pending_rewards?: number;
  total_pending_count?: number;
  total_approved_count?: number;
  total_rejected_count?: number;
  total_referrals_count?: number;
  total_unclaimed_amount?: number;
}
