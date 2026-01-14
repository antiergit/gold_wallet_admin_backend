import { Dialect } from 'sequelize/types';
import { IMySqlConfig } from './mysql.interface';
import { EM } from 'src/constants';
export const mysqlConfig: IMySqlConfig = {
  dev: {
    username: EM.MYSQL.DB_USER,
    password: EM.MYSQL.DB_PASS,
    database: EM.MYSQL.DB_NAME,
    host: EM.MYSQL.DB_HOST,
    port: EM.MYSQL.DB_PORT,
    dialect: EM.MYSQL.DB_DIALECT as Dialect,
  },
  stage: {
    username: EM.MYSQL.DB_USER,
    password: EM.MYSQL.DB_PASS,
    database: EM.MYSQL.DB_NAME,
    host: EM.MYSQL.DB_HOST,
    port: EM.MYSQL.DB_PORT,
    dialect: EM.MYSQL.DB_DIALECT as Dialect,
  },
  prod: {
    username: EM.MYSQL.DB_USER,
    password: EM.MYSQL.DB_PASS,
    database: EM.MYSQL.DB_NAME,
    host: EM.MYSQL.DB_HOST,
    port: EM.MYSQL.DB_PORT,
    dialect: EM.MYSQL.DB_DIALECT as Dialect,
  },
};

export const mysqlOtcConfig: IMySqlConfig = {
  dev: {
    username: EM.OTC_MYSQL.DB_USER,
    password: EM.OTC_MYSQL.DB_PASS,
    database: EM.OTC_MYSQL.DB_NAME || EM.MYSQL.DB_NAME,
    host: EM.OTC_MYSQL.DB_HOST,
    port: EM.OTC_MYSQL.DB_PORT,
    dialect: EM.OTC_MYSQL.DB_DIALECT as Dialect,
  },
  stage: {
    username: EM.OTC_MYSQL.DB_USER,
    password: EM.OTC_MYSQL.DB_PASS,
    database: EM.OTC_MYSQL.DB_NAME || EM.MYSQL.DB_NAME,
    host: EM.OTC_MYSQL.DB_HOST,
    port: EM.OTC_MYSQL.DB_PORT,
    dialect: EM.OTC_MYSQL.DB_DIALECT as Dialect,
  },
  prod: {
    username: EM.OTC_MYSQL.DB_USER,
    password: EM.OTC_MYSQL.DB_PASS,
    database: EM.OTC_MYSQL.DB_NAME || EM.MYSQL.DB_NAME,
    host: EM.OTC_MYSQL.DB_HOST,
    port: EM.OTC_MYSQL.DB_PORT,
    dialect: EM.OTC_MYSQL.DB_DIALECT as Dialect,
  },
};
