import { Player } from '../../entities/player.entity';
import { IPlayerRepository } from '../../interfaces/player-repository.interface';

export class InMemoryPlayerRepository implements IPlayerRepository {
  private players: Player[] = [];

  async findAll(): Promise<Player[]> {
    return Promise.resolve([...this.players]);
  }

  async findPaginated(limit: number, offset: number): Promise<Player[]> {
    return Promise.resolve(this.players.slice(offset, offset + limit));
  }

  async findByName(name: string): Promise<Player[]> {
    const normalizedName = name.toLowerCase();

    return Promise.resolve(
      this.players.filter((player) =>
        player.name.toLowerCase().includes(normalizedName),
      ),
    );
  }

  async findOneById(id: number): Promise<Player | undefined> {
    return Promise.resolve(this.players.find((p) => p.id === id));
  }
}