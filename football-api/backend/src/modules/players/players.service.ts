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

  private fixEncoding(value?: string): string {
    if (!value) {
      return '';
    }

    let fixed = value;

    try {
      fixed = Buffer.from(value, 'latin1').toString('utf8');
    } catch {
      fixed = value;
    }

    fixed = fixed
      .replace(
        /Lionel Andrs Messi Cuccittini/g,
        'Lionel Andrés Messi Cuccittini',
      )
      .replace(/Zlatan Ibrahimovi.*/g, 'Zlatan Ibrahimović')
      .replace(/Ibrahimovi.*/g, 'Ibrahimović')
      .replace(/Mesut\s*.zil/g, 'Mesut Özil')
      .replace(/Mesut\s+zil/g, 'Mesut Özil')
      .replace(/Mesut[\s\S]{1,3}zil/g, 'Mesut Özil')
      .replace(/Ȍzil/g, 'Özil')
      .replace(/�‡/g, 'ć')
      .replace(/�/g, '')
      .replace(/[\u0000-\u001F\u007F-\u009F]/g, '');

    return fixed;
  }

  private mapFilteredPlayer(player: any) {
    return {
      id: Number(player.id),
      name: this.fixEncoding(player.name),
      club: this.fixEncoding(player.club || 'Sin club'),
      position: player.position || 'Unknown',
      nationality: this.fixEncoding(player.nationality || 'Unknown'),
      rating: Number(player.rating) || 0,
      speed: Number(player.speed) || 0,
      shooting: Number(player.shooting) || 0,
      dribbling: Number(player.dribbling) || 0,
      passing: Number(player.passing) || 0,
    };
  }

  async filterPlayers(filters: {
    page?: number;
    limit?: number;
    name?: string;
    club?: string;
    position?: string;
    nationality?: string;
    minSpeed?: number;
    minShooting?: number;
    minDribbling?: number;
    minPassing?: number;
  }) {
    const page = filters.page ?? 1;
    const limit = filters.limit ?? 10;
    const offset = (page - 1) * limit;

    const sequelize = this.playerModel.sequelize;

    if (!sequelize) {
      throw new Error('Sequelize instance not available');
    }

    const conditions: string[] = [];
    const replacements: Record<string, string | number> = {
      limit,
      offset,
    };

    if (filters.name) {
      conditions.push('long_name LIKE :name');
      replacements.name = `%${filters.name}%`;
    }

    if (filters.club) {
      conditions.push('club_name LIKE :club');
      replacements.club = `%${filters.club}%`;
    }

    if (filters.position) {
      conditions.push('player_positions LIKE :position');
      replacements.position = `%${filters.position}%`;
    }

    if (filters.nationality) {
      conditions.push('nationality_name LIKE :nationality');
      replacements.nationality = `%${filters.nationality}%`;
    }

    if (filters.minSpeed !== undefined) {
      conditions.push('COALESCE(pace, 0) >= :minSpeed');
      replacements.minSpeed = filters.minSpeed;
    }

    if (filters.minShooting !== undefined) {
      conditions.push('COALESCE(shooting, 0) >= :minShooting');
      replacements.minShooting = filters.minShooting;
    }

    if (filters.minDribbling !== undefined) {
      conditions.push('COALESCE(dribbling, 0) >= :minDribbling');
      replacements.minDribbling = filters.minDribbling;
    }

    if (filters.minPassing !== undefined) {
      conditions.push('COALESCE(passing, 0) >= :minPassing');
      replacements.minPassing = filters.minPassing;
    }

    const whereClause =
      conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

    const players = await sequelize.query(
      `
      WITH filtered_players AS (
        SELECT
          id,
          CASE
            WHEN long_name LIKE 'Lionel Andrs Messi%' THEN 'Lionel Andrés Messi Cuccittini'
            WHEN long_name LIKE 'Lionel Andrés Messi%' THEN 'Lionel Andrés Messi Cuccittini'
            WHEN long_name LIKE 'Zlatan Ibrahimovi%' THEN 'Zlatan Ibrahimović'
            WHEN long_name LIKE 'Mesut%zil' THEN 'Mesut Özil'
            ELSE long_name
          END AS normalized_name,
          club_name,
          player_positions,
          nationality_name,
          overall,
          pace,
          shooting,
          dribbling,
          passing
        FROM players
        ${whereClause}
      ),
      ranked_players AS (
        SELECT
          *,
          ROW_NUMBER() OVER (
            PARTITION BY normalized_name
            ORDER BY overall DESC, id ASC
          ) AS row_number_player
        FROM filtered_players
      )
      SELECT
        id,
        normalized_name AS name,
        COALESCE(club_name, 'Sin club') AS club,
        SUBSTRING_INDEX(player_positions, ',', 1) AS position,
        COALESCE(nationality_name, 'Unknown') AS nationality,
        overall AS rating,
        COALESCE(pace, 0) AS speed,
        COALESCE(shooting, 0) AS shooting,
        COALESCE(dribbling, 0) AS dribbling,
        COALESCE(passing, 0) AS passing
      FROM ranked_players
      WHERE row_number_player = 1
      ORDER BY rating DESC, name ASC
      LIMIT :limit OFFSET :offset
      `,
      {
        replacements,
        type: QueryTypes.SELECT,
      },
    );

    return players.map((player) => this.mapFilteredPlayer(player));
  }

  async filterFemalePlayers(filters: {
    page?: number;
    limit?: number;
    name?: string;
    club?: string;
    position?: string;
    nationality?: string;
    minSpeed?: number;
    minShooting?: number;
    minDribbling?: number;
    minPassing?: number;
  }) {
    const page = filters.page ?? 1;
    const limit = filters.limit ?? 10;
    const offset = (page - 1) * limit;

    const sequelize = this.femalePlayerModel.sequelize;

    if (!sequelize) {
      throw new Error('Sequelize instance not available');
    }

    const conditions: string[] = [];
    const replacements: Record<string, string | number> = {
      limit,
      offset,
    };

    if (filters.name) {
      conditions.push('long_name LIKE :name');
      replacements.name = `%${filters.name}%`;
    }

    if (filters.club) {
      conditions.push('club_name LIKE :club');
      replacements.club = `%${filters.club}%`;
    }

    if (filters.position) {
      conditions.push('player_positions LIKE :position');
      replacements.position = `%${filters.position}%`;
    }

    if (filters.nationality) {
      conditions.push('nationality_name LIKE :nationality');
      replacements.nationality = `%${filters.nationality}%`;
    }

    if (filters.minSpeed !== undefined) {
      conditions.push('COALESCE(pace, 0) >= :minSpeed');
      replacements.minSpeed = filters.minSpeed;
    }

    if (filters.minShooting !== undefined) {
      conditions.push('COALESCE(shooting, 0) >= :minShooting');
      replacements.minShooting = filters.minShooting;
    }

    if (filters.minDribbling !== undefined) {
      conditions.push('COALESCE(dribbling, 0) >= :minDribbling');
      replacements.minDribbling = filters.minDribbling;
    }

    if (filters.minPassing !== undefined) {
      conditions.push('COALESCE(passing, 0) >= :minPassing');
      replacements.minPassing = filters.minPassing;
    }

    const whereClause =
      conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

    const players = await sequelize.query(
      `
      WITH filtered_players AS (
        SELECT
          id,
          long_name,
          club_name,
          player_positions,
          nationality_name,
          overall,
          pace,
          shooting,
          dribbling,
          passing
        FROM female_players
        ${whereClause}
      ),
      ranked_players AS (
        SELECT
          *,
          ROW_NUMBER() OVER (
            PARTITION BY long_name
            ORDER BY overall DESC, id ASC
          ) AS row_number_player
        FROM filtered_players
      )
      SELECT
        id,
        long_name AS name,
        COALESCE(club_name, 'Sin club') AS club,
        SUBSTRING_INDEX(player_positions, ',', 1) AS position,
        COALESCE(nationality_name, 'Unknown') AS nationality,
        overall AS rating,
        COALESCE(pace, 0) AS speed,
        COALESCE(shooting, 0) AS shooting,
        COALESCE(dribbling, 0) AS dribbling,
        COALESCE(passing, 0) AS passing
      FROM ranked_players
      WHERE row_number_player = 1
      ORDER BY rating DESC, name ASC
      LIMIT :limit OFFSET :offset
      `,
      {
        replacements,
        type: QueryTypes.SELECT,
      },
    );

    return players.map((player) => this.mapFilteredPlayer(player));
  }

  private escapeCsvValue(value: string | number | null | undefined): string {
    const stringValue = String(value ?? '');

    if (
      stringValue.includes(',') ||
      stringValue.includes('"') ||
      stringValue.includes('\n')
    ) {
      return `"${stringValue.replace(/"/g, '""')}"`;
    }

    return stringValue;
  }

  generatePlayersCsv(players: any[]): string {
    const headers = [
      'ID',
      'Nombre',
      'Club',
      'Posición',
      'Nacionalidad',
      'Rating',
      'Velocidad',
      'Tiro',
      'Regate',
      'Pase',
    ];

    const rows = players.map((player) => [
      player.id,
      player.name,
      player.club,
      player.position,
      player.nationality,
      player.rating,
      player.speed,
      player.shooting,
      player.dribbling,
      player.passing,
    ]);

    return [
      headers.join(','),
      ...rows.map((row) =>
        row.map((value) => this.escapeCsvValue(value)).join(','),
      ),
    ].join('\n');
  }

  async exportPlayersCsv(filters: {
    name?: string;
    club?: string;
    position?: string;
    nationality?: string;
    minSpeed?: number;
    minShooting?: number;
    minDribbling?: number;
    minPassing?: number;
  }) {
    const players = await this.filterPlayers({
      ...filters,
      page: 1,
      limit: 10000,
    });

    return this.generatePlayersCsv(players);
  }

  async exportFemalePlayersCsv(filters: {
    name?: string;
    club?: string;
    position?: string;
    nationality?: string;
    minSpeed?: number;
    minShooting?: number;
    minDribbling?: number;
    minPassing?: number;
  }) {
    const players = await this.filterFemalePlayers({
      ...filters,
      page: 1,
      limit: 10000,
    });

    return this.generatePlayersCsv(players);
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
    return this.filterFemalePlayers({
      page,
      limit,
    });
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

  private getTimelineSkillColumn(skill?: string): string {
    const allowedSkills: Record<string, string> = {
      overall: 'overall',
      rating: 'overall',
      pace: 'pace',
      speed: 'pace',
      shooting: 'shooting',
      dribbling: 'dribbling',
      passing: 'passing',
    };

    return allowedSkills[skill ?? 'overall'] ?? 'overall';
  }

  async getPlayerTimeline(id: number, skill = 'overall') {
    const player = await this.playerModel.findByPk(id);

    if (!player) {
      return undefined;
    }

    const sequelize = this.playerModel.sequelize;

    if (!sequelize) {
      throw new Error('Sequelize instance not available');
    }

    const column = this.getTimelineSkillColumn(skill);

    const timeline = await sequelize.query(
      `
      SELECT
        fifa_version AS fifaVersion,
        MAX(${column}) AS value
      FROM players
      WHERE long_name = :name
        AND ${column} IS NOT NULL
      GROUP BY fifa_version
      ORDER BY fifa_version ASC
      `,
      {
        replacements: {
          name: player.longName,
        },
        type: QueryTypes.SELECT,
      },
    );

    return {
      playerId: player.id,
      playerName: this.fixEncoding(player.longName),
      skill: column,
      timeline: (timeline as any[]).map((item) => ({
        fifaVersion: item.fifaVersion,
        value: Number(item.value) || 0,
      })),
    };
  }

  async getFemalePlayerTimeline(id: number, skill = 'overall') {
    const player = await this.femalePlayerModel.findByPk(id);

    if (!player) {
      return undefined;
    }

    const sequelize = this.femalePlayerModel.sequelize;

    if (!sequelize) {
      throw new Error('Sequelize instance not available');
    }

    const column = this.getTimelineSkillColumn(skill);

    const timeline = await sequelize.query(
      `
      SELECT
        fifa_version AS fifaVersion,
        MAX(${column}) AS value
      FROM female_players
      WHERE long_name = :name
        AND ${column} IS NOT NULL
      GROUP BY fifa_version
      ORDER BY fifa_version ASC
      `,
      {
        replacements: {
          name: player.longName,
        },
        type: QueryTypes.SELECT,
      },
    );

    return {
      playerId: player.id,
      playerName: player.longName,
      skill: column,
      timeline: (timeline as any[]).map((item) => ({
        fifaVersion: item.fifaVersion,
        value: Number(item.value) || 0,
      })),
    };
  }
}