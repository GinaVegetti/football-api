import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { QueryTypes } from 'sequelize';

import { IPlayerRepository } from './interfaces/player-repository.interface';
import { Player } from './entities/player.entity';
import { PlayerModel } from './repositories/sequelize/player.model';
import { FemalePlayerModel } from './repositories/sequelize/female-player.model';
import { CreatePlayerDto } from './dto/create-player.dto';
import { UpdatePlayerDto } from './dto/update-player.dto';

@Injectable()
export class PlayersService {
  constructor(
    @Inject('IPlayerRepository')
    private readonly playerRepository: IPlayerRepository,

    @InjectModel(PlayerModel)
    private readonly playerModel: typeof PlayerModel,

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

  async createPlayer(createPlayerDto: CreatePlayerDto) {
    const sequelize = this.playerModel.sequelize;

    if (!sequelize) {
      throw new Error('Sequelize instance not available');
    }

    const result: any = await sequelize.query(
      `
      INSERT INTO players (
        fifa_version,
        fifa_update,
        player_face_url,
        long_name,
        player_positions,
        club_name,
        nationality_name,
        overall,
        potential,
        age,
        pace,
        shooting,
        dribbling,
        passing
      )
      VALUES (
        'CUSTOM',
        'CUSTOM',
        '',
        :name,
        :position,
        :club,
        :nationality,
        :rating,
        :rating,
        25,
        :speed,
        :shooting,
        :dribbling,
        :passing
      )
      `,
      {
        replacements: {
          name: createPlayerDto.name,
          position: createPlayerDto.position,
          club: createPlayerDto.club,
          nationality: createPlayerDto.nationality,
          rating: createPlayerDto.rating,
          speed: createPlayerDto.speed ?? 0,
          shooting: createPlayerDto.shooting ?? 0,
          dribbling: createPlayerDto.dribbling ?? 0,
          passing: createPlayerDto.passing ?? 0,
        },
      },
    );

    const insertId = result[0];

    return {
      id: insertId,
      name: createPlayerDto.name,
      club: createPlayerDto.club,
      position: createPlayerDto.position,
      nationality: createPlayerDto.nationality,
      rating: createPlayerDto.rating,
      speed: createPlayerDto.speed ?? 0,
      shooting: createPlayerDto.shooting ?? 0,
      dribbling: createPlayerDto.dribbling ?? 0,
      passing: createPlayerDto.passing ?? 0,
    };
  }

  async createFemalePlayer(createPlayerDto: CreatePlayerDto) {
    const sequelize = this.femalePlayerModel.sequelize;

    if (!sequelize) {
      throw new Error('Sequelize instance not available');
    }

    const result: any = await sequelize.query(
      `
      INSERT INTO female_players (
        fifa_version,
        fifa_update,
        player_face_url,
        long_name,
        player_positions,
        club_name,
        nationality_name,
        overall,
        potential,
        age,
        pace,
        shooting,
        dribbling,
        passing
      )
      VALUES (
        'CUSTOM',
        'CUSTOM',
        '',
        :name,
        :position,
        :club,
        :nationality,
        :rating,
        :rating,
        25,
        :speed,
        :shooting,
        :dribbling,
        :passing
      )
      `,
      {
        replacements: {
          name: createPlayerDto.name,
          position: createPlayerDto.position,
          club: createPlayerDto.club,
          nationality: createPlayerDto.nationality,
          rating: createPlayerDto.rating,
          speed: createPlayerDto.speed ?? 0,
          shooting: createPlayerDto.shooting ?? 0,
          dribbling: createPlayerDto.dribbling ?? 0,
          passing: createPlayerDto.passing ?? 0,
        },
      },
    );

    const insertId = result[0];

    return {
      id: insertId,
      name: createPlayerDto.name,
      club: createPlayerDto.club,
      position: createPlayerDto.position,
      nationality: createPlayerDto.nationality,
      rating: createPlayerDto.rating,
      speed: createPlayerDto.speed ?? 0,
      shooting: createPlayerDto.shooting ?? 0,
      dribbling: createPlayerDto.dribbling ?? 0,
      passing: createPlayerDto.passing ?? 0,
    };
  }

  async updatePlayer(id: number, updatePlayerDto: UpdatePlayerDto) {
    const player = await this.playerModel.findByPk(id);

    if (!player) {
      throw new NotFoundException(`Player with ID ${id} not found.`);
    }

    const sequelize = this.playerModel.sequelize;

    if (!sequelize) {
      throw new Error('Sequelize instance not available');
    }

    await sequelize.query(
      `
      UPDATE players
      SET
        long_name = :name,
        club_name = :club,
        player_positions = :position,
        nationality_name = :nationality,
        overall = :rating,
        potential = :rating,
        pace = :speed,
        shooting = :shooting,
        dribbling = :dribbling,
        passing = :passing
      WHERE id = :id
      `,
      {
        replacements: {
          id,
          name: updatePlayerDto.name ?? player.longName,
          club: updatePlayerDto.club ?? player.clubName,
          position: updatePlayerDto.position ?? player.playerPositions,
          nationality: updatePlayerDto.nationality ?? player.nationalityName,
          rating: updatePlayerDto.rating ?? player.getDataValue('overall'),
          speed: updatePlayerDto.speed ?? player.getDataValue('pace') ?? 0,
          shooting:
            updatePlayerDto.shooting ?? player.getDataValue('shooting') ?? 0,
          dribbling:
            updatePlayerDto.dribbling ?? player.getDataValue('dribbling') ?? 0,
          passing:
            updatePlayerDto.passing ?? player.getDataValue('passing') ?? 0,
        },
      },
    );

    const updatedPlayer = await this.getPlayerById(id);

    if (!updatedPlayer) {
      throw new NotFoundException(`Player with ID ${id} not found.`);
    }

    return updatedPlayer;
  }

  async updateFemalePlayer(id: number, updatePlayerDto: UpdatePlayerDto) {
    const player = await this.femalePlayerModel.findByPk(id);

    if (!player) {
      throw new NotFoundException(`Female player with ID ${id} not found.`);
    }

    const sequelize = this.femalePlayerModel.sequelize;

    if (!sequelize) {
      throw new Error('Sequelize instance not available');
    }

    await sequelize.query(
      `
      UPDATE female_players
      SET
        long_name = :name,
        club_name = :club,
        player_positions = :position,
        nationality_name = :nationality,
        overall = :rating,
        potential = :rating,
        pace = :speed,
        shooting = :shooting,
        dribbling = :dribbling,
        passing = :passing
      WHERE id = :id
      `,
      {
        replacements: {
          id,
          name: updatePlayerDto.name ?? player.longName,
          club: updatePlayerDto.club ?? player.clubName,
          position: updatePlayerDto.position ?? player.playerPositions,
          nationality: updatePlayerDto.nationality ?? player.nationalityName,
          rating: updatePlayerDto.rating ?? player.getDataValue('overall'),
          speed: updatePlayerDto.speed ?? player.getDataValue('pace') ?? 0,
          shooting:
            updatePlayerDto.shooting ?? player.getDataValue('shooting') ?? 0,
          dribbling:
            updatePlayerDto.dribbling ?? player.getDataValue('dribbling') ?? 0,
          passing:
            updatePlayerDto.passing ?? player.getDataValue('passing') ?? 0,
        },
      },
    );

    const updatedPlayer = await this.getFemalePlayerById(id);

    if (!updatedPlayer) {
      throw new NotFoundException(`Female player with ID ${id} not found.`);
    }

    return updatedPlayer;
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
      rating: player.getDataValue('overall') ?? 0,
      speed: player.getDataValue('pace') ?? 0,
      shooting: player.getDataValue('shooting') ?? 0,
      dribbling: player.getDataValue('dribbling') ?? 0,
      passing: player.getDataValue('passing') ?? 0,
    };
  }
}