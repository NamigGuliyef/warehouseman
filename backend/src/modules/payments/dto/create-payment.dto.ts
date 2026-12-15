import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsNumber, IsOptional, IsString, Min } from 'class-validator';

export class CreatePaymentDto {
  @ApiProperty({ example: 'İş Elanı — Baş anbardar (1 ay)' })
  @IsString()
  title: string;

  @ApiProperty({ example: 1 })
  @IsNumber()
  @Min(0)
  amount: number;

  @ApiPropertyOptional({ example: 'Kapital Bank (Onlayn kart)' })
  @IsOptional()
  @IsString()
  method?: string;
}
