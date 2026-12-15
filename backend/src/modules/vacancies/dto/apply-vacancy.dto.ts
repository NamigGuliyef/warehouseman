import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsEmail, IsOptional, IsString } from 'class-validator';

export class ApplyVacancyDto {
  @ApiProperty({ example: 'Elvin Məmmədov' })
  @IsString()
  fullName: string;

  @ApiProperty({ example: '055 123 45 67' })
  @IsString()
  phone: string;

  @ApiProperty({ example: 'elvin@mail.com' })
  @IsEmail()
  email: string;

  @ApiPropertyOptional({ example: '5 il 1C və WMS təcrübəm var.' })
  @IsOptional()
  @IsString()
  note?: string;

  @ApiPropertyOptional({ example: '/uploads/cvs/cv-123.pdf' })
  @IsOptional()
  @IsString()
  cvFileUrl?: string;
}
