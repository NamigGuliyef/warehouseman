import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsString, MinLength } from 'class-validator';

export class LoginDto {
  @ApiProperty({ example: 'admin@warehouseman.az' })
  @IsEmail()
  email: string;

  @ApiProperty({ example: 'your_password', minLength: 6 })
  @IsString()
  @MinLength(6)
  password: string;
}
