import OtcControls from '../../common/databases/mysql/entities/otc_controls.entity';
import {
    OTC_CONTROLS_REPOSITORY,
} from 'src/constants';

export const OtcProviders = [
  {
    provide: OTC_CONTROLS_REPOSITORY,
    useValue: OtcControls,
  }
];
