import { Inject, Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { QueryTypes } from 'sequelize';

import { IPlayerRepository } from './interfaces/player-repository.interface';
import { Player } from './entities/player.entity';
import { FemalePlayerModel } from './repositories/sequelize/female-player.model';

@Injectable()
export class PlayersService {
  constructor(
    @Inject('IPlayerRepository')
    private readonly playerRepository: IPlayerRepository,

    @InjectModel(FemalePlayerModel)
    private readonly femalePlayerModel: typeof FemalePlayerModel,
  ) {}

  getPlayerById(id: number): Promise<Player | undefined> {
    return this.playerRepository.findOneById(id);
  }

  getPlayers(page = 1, limit = 10): Promise<Player[]> {
    const offset = (page - 1) * limit;

    return this.playerRepository.findPaginated(limit, offset);
  }

  searchPlayers(name: string): Promise<Player[]> {
    return this.playerRepository.findByName(name);
  }

  async findFemalePlayers(page = 1, limit = 10) {
    const offset = (page - 1) * limit;

    const sequelize = this.femalePlayerModel.sequelize;

    if (!sequelize) {
      throw new Error('Sequelize instance not available');
    }

    const players = await sequelize.query(
      `
      SELECT
        MIN(id) AS id,
        long_name AS name,
        COALESCE(MAX(club_name), 'Sin club') AS club,
        SUBSTRING_INDEX(MAX(player_positions), ',', 1) AS position,
        COALESCE(MAX(nationality_name), 'Unknown') AS nationality,
        MAX(overall) AS rating,
        COALESCE(MAX(pace), 0) AS speed,
        COALESCE(MAX(shooting), 0) AS shooting,
        COALESCE(MAX(dribbling), 0) AS dribbling,
        COALESCE(MAX(passing), 0) AS passing
      FROM female_players
      GROUP BY long_name
      ORDER BY rating DESC, name ASC
      LIMIT :limit OFFSET :offset
      `,
      {
        replacements: {
          limit,
          offset,
        },
        type: QueryTypes.SELECT,
      },
    );

    return players;
  }

  async getFemalePlayerById(id: number) {
    const player = await this.femalePlayerModel.findByPk(id);

    if (!player) {
      return undefined;
    }

    return {
      id: player.id,
      name: player.longName,
      club: player.clubName || 'Sin club',
      position: player.playerPositions?.split(',')[0].trim() ?? 'Unknown',
      nationality: player.nationalityName || 'Unknown',
      rating: player.overall,
      speed: player.pace ?? 0,
      shooting: player.shooting ?? 0,
      dribbling: player.dribbling ?? 0,
      passing: player.passing ?? 0,
    };
  }
}