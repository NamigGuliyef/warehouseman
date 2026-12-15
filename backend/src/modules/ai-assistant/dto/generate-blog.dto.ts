import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString, MaxLength, MinLength } from 'class-validator';

export class GenerateBlogDto {
  @ApiProperty({ example: 'Anbarda FIFO və FEFO üsullarının tətbiqi' })
  @IsString()
  @MinLength(3)
  @MaxLength(240)
  title: string;

  @ApiPropertyOptional({ example: 'Anbar İdarəetməsi' })
  @IsOptional()
  @IsString()
  @MaxLength(120)
  category?: string;
}
