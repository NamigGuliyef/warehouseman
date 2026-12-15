import { ApiPropertyOptional, PartialType } from '@nestjs/swagger';
import { IsIn, IsOptional } from 'class-validator';
import { CreateVacancyDto } from './create-vacancy.dto';

export class UpdateVacancyDto extends PartialType(CreateVacancyDto) {
  @ApiPropertyOptional({ enum: ['Aktiv', 'Moderator yoxlanışında'] })
  @IsOptional()
  @IsIn(['Aktiv', 'Moderator yoxlanışında'])
  moderationStatus?: 'Aktiv' | 'Moderator yoxlanışında';
}
