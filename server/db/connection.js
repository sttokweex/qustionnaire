import { Sequelize } from 'sequelize';
import { loadConfig } from '../config.js';

const sequelize = new Sequelize(loadConfig().databaseUrl, {
  dialect: 'postgres',
  logging: false,
});
export default sequelize;
