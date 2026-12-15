import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsArray, IsNumber, IsOptional } from 'class-validator';

export class UpdateXpConfigDto {
  @ApiPropertyOptional({ example: 50 })
  @IsOptional()
  @IsNumber()
  defaultQuestionXp?: number;

  @ApiPropertyOptional({ example: 80 })
  @IsOptional()
  @IsNumber()
  passingScore?: number;

  @ApiPropertyOptional({ example: 200 })
  @IsOptional()
  @IsNumber()
  passingBonusXp?: number;

  @ApiPropertyOptional({
    example: [{ id: 'lvl-1', title: 'Namizəd', minXp: 0, targetXp: 1000, active: true }],
  })
  @IsOptional()
  @IsArray()
  levels?: {
    id: string;
    title: string;
    minXp: number;
    targetXp: number;
    active: boolean;
  }[];

  @ApiPropertyOptional({
    example: [
      {
        id: 'ach-1',
        title: 'İlk Addım',
        description: 'İlk testi tamamla',
        requiredXp: 250,
        bonusXp: 100,
        badgeColor: 'bronze',
        active: true,
      },
    ],
  })
  @IsOptional()
  @IsArray()
  achievements?: {
    id: string;
    title: string;
    description: string;
    requiredXp: number;
    bonusXp: number;
    badgeColor: string;
    icon?: string;
    active: boolean;
  }[];
}
