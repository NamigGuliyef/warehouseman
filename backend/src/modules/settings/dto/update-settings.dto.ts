import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsObject, IsOptional } from 'class-validator';

export class UpdateSettingsDto {
  @ApiPropertyOptional({ example: { companies: true, vacancies: true } })
  @IsOptional()
  @IsObject()
  homeSections?: Record<string, boolean>;

  @ApiPropertyOptional({ example: { courses: true, vacancies: true } })
  @IsOptional()
  @IsObject()
  navbarItems?: Record<string, boolean>;

  @ApiPropertyOptional({
    example: {
      address: 'RST Global | Business & Logistics Center',
      phone: '+994 99 219 14 18',
      whatsapp: '+994 99 219 14 18',
    },
  })
  @IsOptional()
  @IsObject()
  contact?: Record<string, string>;

  @ApiPropertyOptional({ example: { mission: 'Anbar mütəxəssislərinin inkişafı.' } })
  @IsOptional()
  @IsObject()
  about?: Record<string, string>;
}
