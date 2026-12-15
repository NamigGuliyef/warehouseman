import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsBoolean, IsIn, IsNumber, IsOptional, IsString } from 'class-validator';

export class ApplyCourseDto {
  @ApiProperty({ example: 'Rəşad' })
  @IsString()
  firstName: string;

  @ApiProperty({ example: 'Əliyev' })
  @IsString()
  lastName: string;

  @ApiProperty({ example: '055 123 45 67' })
  @IsString()
  phone: string;

  @ApiProperty({ enum: ['eyani', 'online'], example: 'eyani' })
  @IsIn(['eyani', 'online'])
  format: 'eyani' | 'online';

  @ApiPropertyOptional({ example: 250 })
  @IsOptional()
  @IsNumber()
  price?: number;
}

export class UpdateCourseApplicationDto {
  @ApiPropertyOptional({ enum: ['Yeni', 'Əlaqə saxlanıldı', 'Ödənildi'] })
  @IsOptional()
  @IsIn(['Yeni', 'Əlaqə saxlanıldı', 'Ödənildi'])
  status?: 'Yeni' | 'Əlaqə saxlanıldı' | 'Ödənildi';

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}
