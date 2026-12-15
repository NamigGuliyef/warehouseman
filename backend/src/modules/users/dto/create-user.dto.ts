import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsEmail, IsEnum, IsOptional, IsString, MinLength } from 'class-validator';
import { Role } from '../../../common/enums/role.enum';

export class CreateUserDto {
  @ApiProperty({ example: 'Namiq Quliyev' })
  @IsString()
  fullName: string;

  @ApiProperty({ example: 'namiq@warehouseman.az' })
  @IsEmail()
  email: string;

  @ApiProperty({ example: 'Secret2026!', minLength: 6 })
  @IsString()
  @MinLength(6)
  password: string;

  @ApiPropertyOptional({ enum: Role, default: Role.USER })
  @IsOptional()
  @IsEnum(Role)
  role?: Role;

  @ApiPropertyOptional({ example: '+994 50 555 44 33' })
  @IsOptional()
  @IsString()
  phone?: string;

  @ApiPropertyOptional({ example: 'Bakı' })
  @IsOptional()
  @IsString()
  city?: string;

  @ApiPropertyOptional({ example: 'Baş anbardar' })
  @IsOptional()
  @IsString()
  position?: string;

  @ApiPropertyOptional({ example: 'namig-guliyev' })
  @IsOptional()
  @IsString()
  linkedin?: string;

  @ApiPropertyOptional({ example: '/uploads/avatars/avatar.webp' })
  @IsOptional()
  @IsString()
  avatarUrl?: string;
}
