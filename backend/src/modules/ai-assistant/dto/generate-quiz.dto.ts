import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsArray,
  IsInt,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
  MinLength,
} from 'class-validator';

export class GenerateQuizDto {
  @ApiProperty({ example: 'Anbar İşinin Əsasları (Qəbul, Yerləşdirmə, Buraxılış)' })
  @IsString()
  @MinLength(2)
  @MaxLength(200)
  topic: string;

  @ApiPropertyOptional({ example: 'Başlanğıc (Anbar işçisi / Köməkçi)' })
  @IsOptional()
  @IsString()
  @MaxLength(120)
  level?: string;

  @ApiPropertyOptional({ example: 5, default: 5 })
  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(10)
  count?: number;

  @ApiPropertyOptional({ type: [String] })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  previousQuestions?: string[];
}
