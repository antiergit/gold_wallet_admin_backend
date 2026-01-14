import { HttpStatus, HttpException, Inject, Injectable } from '@nestjs/common';
import { GetParamsRequestDto, UpdateStakeStatusDto } from './stake.dto';
import { Stake } from 'src/common/databases/mysql/entities/stake.entity';
import * as CM from 'src/constants';
import { Wallets } from 'src/common/databases/mysql/entities/wallets.entity';

@Injectable()
export class StakeService {
  constructor(
    @Inject(CM.STAKE_REPOSITORY) 
    private readonly stake: typeof Stake,
    @Inject(CM.WALLETS_REPOSITORY)
    private readonly wallets: typeof Wallets,
  ) {}  
  async stakeList(param: GetParamsRequestDto) {
    const { page, limit } = param;
    const validatedPage = Math.max(page, 1);
    const validatedLimit = Math.max(limit, 1);
    const offSet = (validatedPage - 1) * validatedLimit;

    const { rows, count } = await this.stake.findAndCountAll({
      include: [
        {
          model: this.wallets,
          as: 'walletDetail',
          attributes: ['wallet_id', 'wallet_address', 'balance'],  
        },
      ],
      limit: validatedLimit,
      offset: offSet,
      order: [['created_at', 'DESC']],
    });

    return { list: rows, totalCount: count };
  }

  async updateStakeStatus(body: UpdateStakeStatusDto) {
    const { stakeId, status } = body;
    const stake = await this.stake.findByPk(stakeId);
    if (!stake) {
      throw new HttpException('Stake not found', HttpStatus.NOT_FOUND);
    }
    await stake.update({ status: status as Stake['status'] });
    return {};
  }
} 