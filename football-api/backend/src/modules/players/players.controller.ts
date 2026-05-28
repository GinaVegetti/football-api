import {
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  NotFoundException,
  Param,
  ParseIntPipe,
  Query,
  UseGuards,
} from '@nestjs/common';

import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { PlayersService } from './players.service';
import { PlayerDto } from './dto/player.dto';

@Controller('api/players')
@UseGuards(JwtAuthGuard)
export class PlayersController {
  constructor(private readonly playersService: PlayersService) {}

  @Get()
  @HttpCode(HttpStatus.OK)
  async getPlayers(
    @Query('page') page = '1',
    @Query('limit') limit = '10',
  ): Promise<PlayerDto[]> {
    const players = await this.playersService.getPlayers(
      Number(page),
      Number(limit),
    );

    return players.map((player) => new PlayerDto(player));
  }

  @Get('search/by-name')
  @HttpCode(HttpStatus.OK)
  async searchPlayers(
    @Query('name') name: string,
  ): Promise<PlayerDto[]> {
    const players = await this.playersService.searchPlayers(name);

    return players.map((player) => new PlayerDto(player));
  }

  @Get('female')
  @HttpCode(HttpStatus.OK)
  async getFemalePlayers(
    @Query('page') page = '1',
    @Query('limit') limit = '10',
  ) {
    return this.playersService.findFemalePlayers(
      Number(page),
      Number(limit),
    );
  }

  @Get('female/:id')
  @HttpCode(HttpStatus.OK)
  async getFemalePlayerById(
    @Param('id', ParseIntPipe) id: number,
  ) {
    const player = await this.playersService.getFemalePlayerById(id);

    if (!player) {
      throw new NotFoundException(`Female player with ID ${id} not found.`);
    }

    return player;
  }

  @Get(':id')
  @HttpCode(HttpStatus.OK)
  async getPlayerById(
    @Param('id', ParseIntPipe) id: number,
  ): Promise<PlayerDto | undefined> {
    const player = await this.playersService.getPlayerById(id);

    if (!player) {
      throw new NotFoundException(`Player with ID ${id} not found.`);
    }

    return new PlayerDto(player);
  }
}