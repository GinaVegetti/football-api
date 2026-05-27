import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Player } from '../../entities/player.entity';
import { IPlayerRepository } from '../../interfaces/player-repository.interface';
import { PlayerDto } from './player.dto';

@Injectable()
export class TypeOrmPlayerRepository implements IPlayerRepository {
  constructor(
    @InjectRepository(PlayerDto)
    private readonly playerRepository: Repository<PlayerDto>,
  ) {}

  async findAll(): Promise<Player[]> {
    const playerList = await this.playerRepository.find();
    return playerList.map((x) => this.mapToEntity(x));
  }

  async findPaginated(limit: number, offset: number): Promise<Player[]> {
    const playerList = await this.playerRepository.find({
      take: limit,
      skip: offset,
    });

    return playerList.map((x) => this.mapToEntity(x));
  }

  async findByName(name: string): Promise<Player[]> {
    const players = await this.findAll();
    const normalizedName = name.toLowerCase();

    return players.filter((player) =>
      player.name.toLowerCase().includes(normalizedName),
    );
  }

  async findOneById(id: number): Promise<Player | undefined> {
    const dto = await this.playerRepository.findOne({ where: { id } });

    if (dto === null) {
      return undefined;
    }

    return this.mapToEntity(dto);
  }

  private mapToEntity(playerDto: PlayerDto): Player {
    const player = new Player();

    player.id = playerDto.id;
    player.name = playerDto.longName;
    player.club = playerDto.clubName || 'Unknown Club';
    player.position =
      playerDto.playerPositions?.split(',')[0].trim() ?? 'Unknown';
    player.nationality = playerDto.nationalityName || 'Unknown Nationality';
    player.rating = playerDto.overall;
    player.speed = playerDto.pace ?? 0;
    player.shooting = playerDto.shooting ?? 0;
    player.dribbling = playerDto.dribbling ?? 0;
    player.passing = playerDto.passing ?? 0;

    return player;
  }
}