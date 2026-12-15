import { ApiProperty } from '@nestjs/swagger';
import { ArrayMaxSize, IsArray, IsIn, IsString } from 'class-validator';

export class TranslateBatchDto {
  @ApiProperty({ enum: ['EN', 'RU'], example: 'EN' })
  @IsIn(['EN', 'RU'])
  targetLang: 'EN' | 'RU';

  @ApiProperty({ type: [String], example: ['Baş anbardar', 'Anbar idarəetməsi'] })
  @IsArray()
  @ArrayMaxSize(80)
  @IsString({ each: true })
  texts: string[];
}
