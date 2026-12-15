import { ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsBoolean,
  IsNumber,
  IsObject,
  IsOptional,
  IsString,
} from 'class-validator';

export class SubmitAttemptDto {
  @ApiPropertyOptional({ example: 'Elvin Məmmədov' })
  @IsOptional()
  @IsString()
  userName?: string;

  @ApiPropertyOptional({ example: 'Anbar İdarəetməsi Testi' })
  @IsOptional()
  @IsString()
  quizTitle?: string;

  @ApiPropertyOptional({ example: { 'q-1': 0, 'q-2': 2 } })
  @IsOptional()
  @IsObject()
  answers?: Record<string, number>;

  @ApiPropertyOptional()
  @IsOptional()
  @IsNumber()
  scorePercent?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsNumber()
  correctCount?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsNumber()
  totalQuestions?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  passed?: boolean;

  @ApiPropertyOptional()
  @IsOptional()
  @IsNumber()
  timeTakenSeconds?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsNumber()
  xpEarned?: number;
}
