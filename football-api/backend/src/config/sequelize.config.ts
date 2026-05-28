// src/config/sequelize.config.ts

import { SequelizeModuleOptions } from '@nestjs/sequelize';
import * as dotenv from 'dotenv';
import { PlayerModel } from 'src/modules/players/repositories/sequelize/player.model';
import { FemalePlayerModel } from 'src/modules/players/repositories/sequelize/female-player.model';

dotenv.config();

const sequelizeConfig: SequelizeModuleOptions = {
  dialect: 'mysql',

  host: process.env.DB_HOST || 'localhost',

  port: parseInt(process.env.DB_PORT || '3306', 10),

  username: process.env.DB_USER || 'root',

  password: process.env.DB_PASSWORD || '',

  database: process.env.DB_NAME || 'test',

  models: [PlayerModel, FemalePlayerModel],

  autoLoadModels: true,

  synchronize: true,

  logging: false,

  dialectOptions: {
    charset: 'utf8mb4',
  },

  define: {
    charset: 'utf8mb4',
    collate: 'utf8mb4_unicode_ci',
  },

  pool: {
    max: 5,
    min: 0,
    acquire: 30000,
    idle: 10000,
  },
};

export default sequelizeConfig;