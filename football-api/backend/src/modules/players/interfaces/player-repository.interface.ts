import { Player } from '../entities/player.entity';

export interface IPlayerRepository {
  findAll(): Promise<Player[]>;
  findOneById(id: number): Promise<Player | undefined>;
  findPaginated(limit: number, offset: number): Promise<Player[]>;
  findByName(name: string): Promise<Player[]>;
}