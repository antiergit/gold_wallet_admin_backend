import Banner from 'src/common/databases/mysql/entities/banner.entity';
import { BANNERS } from 'src/constants';

export const BannerProviders = [
  {
    provide: BANNERS,
    useValue: Banner,
  },
];
