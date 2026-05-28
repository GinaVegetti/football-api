import { Module } from '@nestjs/common';
import { SequelizeModule } from '@nestjs/sequelize';

import { PlayersController } from './players.controller';
import { PlayersService } from './players.service';

import { PlayerModel } from './repositories/sequelize/player.model';
import { FemalePlayerModel } from './repositories/sequelize/female-player.model';
import { SequelizePlayerRepository } from './repositories/sequelize/sequelize-player.repository';

@Module({
  imports: [
    SequelizeModule.forFeature([PlayerModel, FemalePlayerModel]),
  ],
  controllers: [PlayersController],
  providers: [
    PlayersService,
    {
      provide: 'IPlayerRepository',
      useClass: SequelizePlayerRepository,
    },
  ],
})
export class PlayersModule {}