import { Inject, Injectable } from '@nestjs/common';
import { IPlayerRepository } from './interfaces/player-repository.interface';
import { Player } from './entities/player.entity';

@Injectable()
export class PlayersService {
  constructor(
    @Inject('IPlayerRepository')
    private readonly playerRepository: IPlayerRepository,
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
}