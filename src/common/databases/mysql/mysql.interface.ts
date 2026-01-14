import { Dialect } from 'sequelize';
export interface IMySqlConfigAttributes {
  username?: string;
  password?: string;
  database?: string;
  host?: string;
  port?: string | number;
  dialect?: Dialect;
  urlDatabase?: string;
}

export interface IMySqlConfig {
  dev: IMySqlConfigAttributes;
  stage: IMySqlConfigAttributes;
  prod: IMySqlConfigAttributes;
}
