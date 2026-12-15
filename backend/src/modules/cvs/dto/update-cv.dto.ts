import { ApiPropertyOptional, PartialType } from '@nestjs/swagger';
import { IsIn, IsOptional } from 'class-validator';
import { CreateCvDto } from './create-cv.dto';

export class UpdateCvDto extends PartialType(CreateCvDto) {
  @ApiPropertyOptional({ enum: ['Aktiv', 'Moderator yoxlanışında'] })
  @IsOptional()
  @IsIn(['Aktiv', 'Moderator yoxlanışında'])
  moderationStatus?: 'Aktiv' | 'Moderator yoxlanışında';
}
