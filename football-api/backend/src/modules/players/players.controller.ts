import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  NotFoundException,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
  Res,
  UseGuards,
} from '@nestjs/common';
import { Response } from 'express';

import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { PlayersService } from './players.service';
import { PlayerDto } from './dto/player.dto';
import { CreatePlayerDto } from './dto/create-player.dto';
import { UpdatePlayerDto } from './dto/update-player.dto';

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

  @Get('filter')
  @HttpCode(HttpStatus.OK)
  async filterPlayers(
    @Query('page') page = '1',
    @Query('limit') limit = '10',
    @Query('name') name?: string,
    @Query('club') club?: string,
    @Query('position') position?: string,
    @Query('nationality') nationality?: string,
    @Query('minSpeed') minSpeed?: string,
    @Query('minShooting') minShooting?: string,
    @Query('minDribbling') minDribbling?: string,
    @Query('minPassing') minPassing?: string,
  ) {
    return this.playersService.filterPlayers({
      page: Number(page),
      limit: Number(limit),
      name,
      club,
      position,
      nationality,
      minSpeed: minSpeed ? Number(minSpeed) : undefined,
      minShooting: minShooting ? Number(minShooting) : undefined,
      minDribbling: minDribbling ? Number(minDribbling) : undefined,
      minPassing: minPassing ? Number(minPassing) : undefined,
    });
  }

  @Get('export/csv')
  @HttpCode(HttpStatus.OK)
  async exportPlayersCsv(
    @Res() res: Response,
    @Query('name') name?: string,
    @Query('club') club?: string,
    @Query('position') position?: string,
    @Query('nationality') nationality?: string,
    @Query('minSpeed') minSpeed?: string,
    @Query('minShooting') minShooting?: string,
    @Query('minDribbling') minDribbling?: string,
    @Query('minPassing') minPassing?: string,
  ) {
    const csv = await this.playersService.exportPlayersCsv({
      name,
      club,
      position,
      nationality,
      minSpeed: minSpeed ? Number(minSpeed) : undefined,
      minShooting: minShooting ? Number(minShooting) : undefined,
      minDribbling: minDribbling ? Number(minDribbling) : undefined,
      minPassing: minPassing ? Number(minPassing) : undefined,
    });

    res.header('Content-Type', 'text/csv; charset=utf-8');
    res.header(
      'Content-Disposition',
      'attachment; filename="players-filtered.csv"',
    );

    return res.send('\uFEFF' + csv);
  }

  @Post()
  @HttpCode(HttpStatus.CREATED)
  async createPlayer(@Body() createPlayerDto: CreatePlayerDto) {
    return this.playersService.createPlayer(createPlayerDto);
  }

  @Post('female')
  @HttpCode(HttpStatus.CREATED)
  async createFemalePlayer(@Body() createPlayerDto: CreatePlayerDto) {
    return this.playersService.createFemalePlayer(createPlayerDto);
  }

  @Get('search/by-name')
  @HttpCode(HttpStatus.OK)
  async searchPlayers(@Query('name') name: string): Promise<PlayerDto[]> {
    const players = await this.playersService.searchPlayers(name);

    return players.map((player) => new PlayerDto(player));
  }

  @Get('female')
  @HttpCode(HttpStatus.OK)
  async getFemalePlayers(
    @Query('page') page = '1',
    @Query('limit') limit = '10',
  ) {
    return this.playersService.findFemalePlayers(Number(page), Number(limit));
  }

  @Get('female/filter')
  @HttpCode(HttpStatus.OK)
  async filterFemalePlayers(
    @Query('page') page = '1',
    @Query('limit') limit = '10',
    @Query('name') name?: string,
    @Query('club') club?: string,
    @Query('position') position?: string,
    @Query('nationality') nationality?: string,
    @Query('minSpeed') minSpeed?: string,
    @Query('minShooting') minShooting?: string,
    @Query('minDribbling') minDribbling?: string,
    @Query('minPassing') minPassing?: string,
  ) {
    return this.playersService.filterFemalePlayers({
      page: Number(page),
      limit: Number(limit),
      name,
      club,
      position,
      nationality,
      minSpeed: minSpeed ? Number(minSpeed) : undefined,
      minShooting: minShooting ? Number(minShooting) : undefined,
      minDribbling: minDribbling ? Number(minDribbling) : undefined,
      minPassing: minPassing ? Number(minPassing) : undefined,
    });
  }

  @Get('female/export/csv')
  @HttpCode(HttpStatus.OK)
  async exportFemalePlayersCsv(
    @Res() res: Response,
    @Query('name') name?: string,
    @Query('club') club?: string,
    @Query('position') position?: string,
    @Query('nationality') nationality?: string,
    @Query('minSpeed') minSpeed?: string,
    @Query('minShooting') minShooting?: string,
    @Query('minDribbling') minDribbling?: string,
    @Query('minPassing') minPassing?: string,
  ) {
    const csv = await this.playersService.exportFemalePlayersCsv({
      name,
      club,
      position,
      nationality,
      minSpeed: minSpeed ? Number(minSpeed) : undefined,
      minShooting: minShooting ? Number(minShooting) : undefined,
      minDribbling: minDribbling ? Number(minDribbling) : undefined,
      minPassing: minPassing ? Number(minPassing) : undefined,
    });

    res.header('Content-Type', 'text/csv; charset=utf-8');
    res.header(
      'Content-Disposition',
      'attachment; filename="female-players-filtered.csv"',
    );

    return res.send('\uFEFF' + csv);
  }

  @Get('female/:id/timeline')
  @HttpCode(HttpStatus.OK)
  async getFemalePlayerTimeline(
    @Param('id', ParseIntPipe) id: number,
    @Query('skill') skill = 'overall',
  ) {
    const timeline = await this.playersService.getFemalePlayerTimeline(
      id,
      skill,
    );

    if (!timeline) {
      throw new NotFoundException(`Female player with ID ${id} not found.`);
    }

    return timeline;
  }

  @Patch('female/:id')
  @HttpCode(HttpStatus.OK)
  async updateFemalePlayer(
    @Param('id', ParseIntPipe) id: number,
    @Body() updatePlayerDto: UpdatePlayerDto,
  ) {
    return this.playersService.updateFemalePlayer(id, updatePlayerDto);
  }

  @Get('female/:id')
  @HttpCode(HttpStatus.OK)
  async getFemalePlayerById(@Param('id', ParseIntPipe) id: number) {
    const player = await this.playersService.getFemalePlayerById(id);

    if (!player) {
      throw new NotFoundException(`Female player with ID ${id} not found.`);
    }

    return player;
  }

  @Get(':id/timeline')
  @HttpCode(HttpStatus.OK)
  async getPlayerTimeline(
    @Param('id', ParseIntPipe) id: number,
    @Query('skill') skill = 'overall',
  ) {
    const timeline = await this.playersService.getPlayerTimeline(id, skill);

    if (!timeline) {
      throw new NotFoundException(`Player with ID ${id} not found.`);
    }

    return timeline;
  }

  @Patch(':id')
  @HttpCode(HttpStatus.OK)
  async updatePlayer(
    @Param('id', ParseIntPipe) id: number,
    @Body() updatePlayerDto: UpdatePlayerDto,
  ) {
    return this.playersService.updatePlayer(id, updatePlayerDto);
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