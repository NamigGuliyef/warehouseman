import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsArray,
  IsBoolean,
  IsIn,
  IsInt,
  IsNumber,
  IsOptional,
  IsString,
  Min,
  ValidateNested,
} from 'class-validator';

export class QuizQuestionDto {
  @ApiProperty({ example: 'q-1' })
  @IsString()
  id: string;

  @ApiProperty({ example: 'FIFO nə deməkdir?' })
  @IsString()
  question: string;

  @ApiProperty({
    type: [String],
    example: ['İlk daxil olan ilk çıxar', 'Son daxil olan ilk çıxar'],
  })
  @IsArray()
  options: string[];

  @ApiProperty({ example: 0 })
  @IsInt()
  @Min(0)
  correctIndex: number;

  @ApiPropertyOptional({ example: 'First In First Out metodu.' })
  @IsOptional()
  @IsString()
  explanation?: string;

  @ApiPropertyOptional({ example: 50, default: 50 })
  @IsOptional()
  @IsNumber()
  @Min(0)
  xpPoints?: number;

  @ApiPropertyOptional({ default: true })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}

export class CreateQuizDto {
  @ApiProperty({ example: 'WMS və Anbar Uçotu İmtahanı' })
  @IsString()
  title: string;

  @ApiPropertyOptional({ example: 'Anbar əməliyyatları üzrə praktiki test' })
  @IsOptional()
  @IsString()
  subtitle?: string;

  @ApiPropertyOptional({ example: 'Anbar İdarəetməsi' })
  @IsOptional()
  @IsString()
  category?: string;

  @ApiPropertyOptional({
    enum: ['Başlanğıc', 'Orta', 'Peşəkar'],
    default: 'Orta',
  })
  @IsOptional()
  @IsIn(['Başlanğıc', 'Orta', 'Peşəkar'])
  difficulty?: 'Başlanğıc' | 'Orta' | 'Peşəkar';

  @ApiPropertyOptional({ example: 15, default: 10 })
  @IsOptional()
  @IsInt()
  @Min(1)
  durationMinutes?: number;

  @ApiPropertyOptional({ example: 80, default: 80 })
  @IsOptional()
  @IsInt()
  @Min(1)
  passingScore?: number;

  @ApiProperty({ type: [QuizQuestionDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => QuizQuestionDto)
  questions: QuizQuestionDto[];
}
