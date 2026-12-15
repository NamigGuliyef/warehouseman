import { ApiProperty } from '@nestjs/swagger';
import { IsBoolean } from 'class-validator';

export class ToggleStatusDto {
  @ApiProperty({ example: true, description: 'Aktiv (true) və ya Deaktiv (false)' })
  @IsBoolean()
  isActive: boolean;
}
