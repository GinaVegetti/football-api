import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { Op } from 'sequelize';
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
    const playerList = await this.playerModel.findAll({
      limit,
      offset,
    });

    return playerList.map((x) => this.mapToEntity(x));
  }

  async findByName(name: string): Promise<Player[]> {
    const playerList = await this.playerModel.findAll({
      where: {
        longName: {
          [Op.like]: `%${name}%`,
        },
      },
      limit: 20,
    });

    return playerList.map((x) => this.mapToEntity(x));
  }

  async findOneById(id: number): Promise<Player | undefined> {
    const model = await this.playerModel.findByPk(id);

    if (!model) {
      return undefined;
    }

    return this.mapToEntity(model);
  }

  private mapToEntity(model: PlayerModel): Player {
    const player = new Player();

    player.id = model.id;
    player.name = model.longName;
    player.club = model.clubName || 'Unknown Club';
    player.position = model.playerPositions?.split(',')[0].trim() ?? 'Unknown';
    player.nationality = model.nationalityName || 'Unknown Nationality';
    player.rating = model.overall;
    player.speed = model.pace ?? 0;
    player.shooting = model.shooting ?? 0;
    player.dribbling = model.dribbling ?? 0;
    player.passing = model.passing ?? 0;

    return player;
  }
}