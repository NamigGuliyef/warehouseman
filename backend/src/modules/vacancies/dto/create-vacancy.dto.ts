import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString } from 'class-validator';

export class CreateVacancyDto {
  @ApiProperty({ example: 'Baş anbardar' })
  @IsString()
  position: string;

  @ApiProperty({ example: 'RST Logistics MMC' })
  @IsString()
  companyName: string;

  @ApiPropertyOptional({ example: '/uploads/logos/company.webp' })
  @IsOptional()
  @IsString()
  companyLogo?: string;

  @ApiPropertyOptional({ example: 'Bakı' })
  @IsOptional()
  @IsString()
  city?: string;

  @ApiPropertyOptional({ example: '1200 – 1500 AZN' })
  @IsOptional()
  @IsString()
  salary?: string;

  @ApiPropertyOptional({ example: 'Ali (Bakalavr)' })
  @IsOptional()
  @IsString()
  education?: string;

  @ApiPropertyOptional({ example: '3 – 5 il' })
  @IsOptional()
  @IsString()
  experience?: string;

  @ApiPropertyOptional({ example: 'Fərq etmir' })
  @IsOptional()
  @IsString()
  gender?: string;

  @ApiPropertyOptional({ example: '25 – 42' })
  @IsOptional()
  @IsString()
  ageRange?: string;

  @ApiPropertyOptional({ example: 'Tam ştat' })
  @IsOptional()
  @IsString()
  schedule?: string;

  @ApiPropertyOptional({ example: '<p>Anbar əməliyyatlarının idarə edilməsi...</p>' })
  @IsOptional()
  @IsString()
  descriptionHtml?: string;

  @ApiPropertyOptional({ example: 'Namiq Quliyev' })
  @IsOptional()
  @IsString()
  contactPerson?: string;

  @ApiPropertyOptional({ example: '+994 99 219 14 18' })
  @IsOptional()
  @IsString()
  phone?: string;

  @ApiPropertyOptional({ example: 'hr@warehouseman.az' })
  @IsOptional()
  @IsString()
  email?: string;
}
