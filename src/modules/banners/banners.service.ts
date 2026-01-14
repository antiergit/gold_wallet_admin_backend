import { Inject } from '@nestjs/common';
import {
  BannersEditDto,
  CreateBannerDto,
  GetParamsRequestDto,
} from './banners.dto';
import * as CM from 'src/constants';
import Banners from 'src/common/databases/mysql/entities/banner.entity';
import { throwError } from 'src/helpers/responseHandler';

export class BannersService {
  constructor(
    @Inject(CM.BANNERS)
    private readonly banners: typeof Banners,
  ) {}

  async bannersList(
    param: GetParamsRequestDto,
  ): Promise<{ list: Banners[]; totalCount: number }> {
    const { page, limit } = param;
    const validatedPage = Math.max(page, 1);
    const validatedLimit = Math.max(limit, 1);
    const offSet = (validatedPage - 1) * validatedLimit;

    const { rows, count } = await this.banners.findAndCountAll({
      limit: validatedLimit,
      offset: offSet,
      order: [['created_at', 'DESC']],
    });

    return { list: rows, totalCount: count };
  }

  async deleteRewardCriteria(bannerId: number): Promise<{ message: string }> {
    const findBanner = await this.banners.findOne({
      where: { id: bannerId },
    });

    if (!findBanner) {
      throwError('Banner not found');
    }

    await findBanner.destroy();

    return { message: 'Banner deleted successfully' };
  }

  async addBanner(payload: CreateBannerDto): Promise<void> {
    await this.banners.create({
      title: payload.title,
      link: payload.link,
      image: payload.image,
      type: payload.type,
    });
  }

  async editBanner(bannerId: number, payload: BannersEditDto): Promise<void> {
    const banner = await this.banners.findByPk(bannerId);

    if (!banner) {
      throwError('Banner not found');
    }

    await banner.update(payload);
  }
}
