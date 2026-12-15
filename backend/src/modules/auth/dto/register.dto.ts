import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsString, MinLength } from 'class-validator';

export class RegisterDto {
  @ApiProperty({ example: 'Elvin Məmmədov' })
  @IsString()
  fullName: string;

  @ApiProperty({ example: 'elvin@mail.com' })
  @IsEmail()
  email: string;

  @ApiProperty({ example: 'Secret2026!', minLength: 6 })
  @IsString()
  @MinLength(6)
  password: string;
}
