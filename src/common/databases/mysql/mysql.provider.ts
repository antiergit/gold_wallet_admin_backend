import { Sequelize } from 'sequelize-typescript';
import { mysqlConfig, mysqlOtcConfig } from './mysql.config';
import {
  SEQUELIZE,
  SEQUELIZE_OTC,
  DEVELOPMENT,
  STAGE,
  PRODUCTION,
  EM,
} from '../../../constants';
import { seedDB } from './mysql.seed';

export const mysqlProviders = [
  {
    provide: SEQUELIZE,
    useFactory: async () => {
      let config: unknown;

      switch (EM.NODE_ENV) {
        case DEVELOPMENT:
          config = mysqlConfig.dev;
          break;
        case STAGE:
          config = mysqlConfig.stage;
          break;
        case PRODUCTION:
          config = mysqlConfig.prod;
          break;
        default:
          config = mysqlConfig.dev;
      }

      /** create tables with seed files */
      const sequelize = new Sequelize(config);
      sequelize.addModels([__dirname + '/entities/**/*.entity{.ts,.js}']);
      await sequelize.sync({ force: false, alter: false });
      seedDB(sequelize);

      return sequelize;
    },
  },
  {
    provide: SEQUELIZE_OTC,
    useFactory: async () => {
      let config: unknown;

      switch (EM.NODE_ENV) {
        case DEVELOPMENT:
          config = mysqlOtcConfig.dev;
          break;
        case STAGE:
          config = mysqlOtcConfig.stage;
          break;
        case PRODUCTION:
          config = mysqlOtcConfig.prod;
          break;
        default:
          config = mysqlOtcConfig.dev;
      }

      const sequelize = new Sequelize(config);
      sequelize.addModels([__dirname + '/otc-entities/**/*.entity{.ts,.js}']);
      await sequelize.sync({ force: false, alter: false });
      return sequelize;
    },
  },
];
