import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { Op, QueryTypes } from 'sequelize';

import { PlayerModel } from './player.model';
import { IPlayerRepository } from '../../interfaces/player-repository.interface';
import { Player } from '../../entities/player.entity';

@Injectable()
export class SequelizePlayerRepository implements IPlayerRepository {
  constructor(
    @InjectModel(PlayerModel)
    private readonly playerModel: typeof PlayerModel,
  ) {}

  async findAll(): Promise<Player[]> {
    const playerList = await this.playerModel.findAll();
    return playerList.map((x) => this.mapToEntity(x));
  }

  async findPaginated(limit: number, offset: number): Promise<Player[]> {
    const sequelize = this.playerModel.sequelize;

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
      FROM players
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

    return (players as any[]).map((player) => this.mapRawToEntity(player));
  }

  async findByName(name: string): Promise<Player[]> {
    const sequelize = this.playerModel.sequelize;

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
      FROM players
      WHERE long_name LIKE :name
      GROUP BY long_name
      ORDER BY rating DESC, name ASC
      LIMIT 20
      `,
      {
        replacements: {
          name: `%${name}%`,
        },
        type: QueryTypes.SELECT,
      },
    );

    return (players as any[]).map((player) => this.mapRawToEntity(player));
  }

  async findOneById(id: number): Promise<Player | undefined> {
    const model = await this.playerModel.findByPk(id);

    if (!model) {
      return undefined;
    }

    return this.mapToEntity(model);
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

  private mapRawToEntity(rawPlayer: any): Player {
    const player = new Player();

    player.id = Number(rawPlayer.id);
    player.name = this.fixEncoding(rawPlayer.name);
    player.club = this.fixEncoding(rawPlayer.club || 'Unknown Club');
    player.position = rawPlayer.position || 'Unknown';
    player.nationality = this.fixEncoding(
      rawPlayer.nationality || 'Unknown Nationality',
    );
    player.rating = Number(rawPlayer.rating) || 0;
    player.speed = Number(rawPlayer.speed) || 0;
    player.shooting = Number(rawPlayer.shooting) || 0;
    player.dribbling = Number(rawPlayer.dribbling) || 0;
    player.passing = Number(rawPlayer.passing) || 0;

    return player;
  }

  private mapToEntity(model: PlayerModel): Player {
    const player = new Player();

    player.id = model.id;
    player.name = this.fixEncoding(model.longName);
    player.club = this.fixEncoding(model.clubName || 'Unknown Club');
    player.position = model.playerPositions?.split(',')[0].trim() ?? 'Unknown';
    player.nationality = this.fixEncoding(
      model.nationalityName || 'Unknown Nationality',
    );

    player.rating = model.getDataValue('overall') ?? 0;
    player.speed = model.getDataValue('pace') ?? 0;
    player.shooting = model.getDataValue('shooting') ?? 0;
    player.dribbling = model.getDataValue('dribbling') ?? 0;
    player.passing = model.getDataValue('passing') ?? 0;

    return player;
  }
}