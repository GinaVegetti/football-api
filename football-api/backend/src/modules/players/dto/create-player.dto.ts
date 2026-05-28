import {
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Max,
  Min,
} from 'class-validator';

export class CreatePlayerDto {
  @IsString()
  @IsNotEmpty()
  name: string;

  @IsString()
  @IsNotEmpty()
  club: string;

  @IsString()
  @IsNotEmpty()
  position: string;

  @IsString()
  @IsNotEmpty()
  nationality: string;

  @IsInt()
  @Min(1)
  @Max(99)
  rating: number;

  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(99)
  speed?: number;

  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(99)
  shooting?: number;

  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(99)
  dribbling?: number;

  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(99)
  passing?: number;
}