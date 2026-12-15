import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsObject, IsOptional, IsString } from 'class-validator';

export class CreateCvDto {
  @ApiProperty({
    example: 'charcoal-banner',
    enum: ['navy-sidebar', 'editorial-serif', 'charcoal-banner'],
  })
  @IsString()
  templateId: string;

  @ApiPropertyOptional({ example: '14 Aprel 1994' })
  @IsOptional()
  @IsString()
  formattedBirthDate?: string;

  @ApiProperty({
    example: {
      position: 'Baş anbardar',
      firstName: 'Elvin',
      lastName: 'Məmmədov',
      city: 'Bakı',
      expectedSalary: '1400',
      phone: '+994 55 123 45 67',
      email: 'elvin@mail.com',
    },
  })
  @IsObject()
  form: Record<string, any>;
}
