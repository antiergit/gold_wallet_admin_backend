import { Inject } from '@nestjs/common';
import {
  AddRewardCriteriaDto,
  EditParamsRequestDto,
  EditRewardCriteriaDto,
  GetParamsRequestDto,
  // RewardCriteriaEnum,
} from './reward-criteria.dto';
import * as CM from 'src/constants';
import RewardSettings from 'src/common/databases/mysql/entities/reward_settings.entity';
import { throwError } from 'src/helpers/responseHandler';
import Coins from 'src/common/databases/mysql/entities/coins.entity';

export class RewardCriteriaService {
  constructor(
    @Inject(CM.REWARD_CRITERIA)
    private readonly rewardSettings: typeof RewardSettings,
  ) {}

  async rewardCriteriaList(
    param: GetParamsRequestDto,
  ): Promise<{ list: RewardSettings[]; totalCount: number }> {
    const { page, limit } = param;
    const validatedPage = Math.max(page, 1);
    const validatedLimit = Math.max(limit, 1);
    const offSet = (validatedPage - 1) * validatedLimit;

    const { rows, count } = await this.rewardSettings.findAndCountAll({
      limit: validatedLimit,
      offset: offSet,
      include: [
        {
          model: Coins,
          as: 'coins',
          required: true,
          attributes: [
            'coin_family',
            'is_token',
            'coin_image',
            'coin_name',
            'token_standard',
          ],
          where: {
            status: 'active',
          },
        },
      ],
      order: [['created_at', 'DESC']],
    });

    return { list: rows, totalCount: count };
  }

  async deleteRewardCriteria(criteriaId: number): Promise<{ message: string }> {
    const rewardCriteria = await this.rewardSettings.findOne({
      where: { id: criteriaId },
    });

    if (!rewardCriteria) {
      throwError('Reward criterion not found');
    }

    await rewardCriteria.destroy();

    return { message: 'Reward criterion deleted successfully' };
  }

  async addRewardCriteria(payload: AddRewardCriteriaDto): Promise<void> {
    await this.rewardSettings.create({
      criteria: payload.criteriaTitle,
      admin_percentage: payload.adminPercentage,
      referral_percentage: payload.referralPercentage,
      referee_percentage: payload.refereePercentage,
      reward_coin_id: 25,
      cmc_id: 825,
      status: 1,
    });
  }

  async editRewardCriteria(
    params: EditParamsRequestDto,
    payload: EditRewardCriteriaDto,
  ): Promise<{ message: string }> {
    const { swapCriteriaId, referalCriteriaId } = params;

    const rewardCriteria = await this.rewardSettings.findOne({
      where: { id: swapCriteriaId },
    });

    if (!rewardCriteria) {
      throwError('Reward criterion not found');
    }

    await this.rewardSettings.update(
      {
        admin_percentage: payload.swapAdminPercentage,
        referee_percentage: payload.swapRefereePercentage,
      },
      {
        where: {
          id: swapCriteriaId,
        },
      },
    );

    await this.rewardSettings.update(
      {
        admin_percentage: payload.adminPercentage,
        referral_percentage: payload.referralPercentage,
        referee_percentage: payload.refereePercentage,
      },
      {
        where: {
          id: referalCriteriaId,
        },
      },
    );

    return { message: 'Reward criterion updated successfully' };
  }
}
