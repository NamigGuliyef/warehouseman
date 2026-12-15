import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { Role } from '../../common/enums/role.enum';
import { UsersService } from '../users/users.service';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';

@Injectable()
export class AuthService {
  constructor(
    private readonly usersService: UsersService,
    private readonly jwtService: JwtService,
  ) {}

  async register(dto: RegisterDto) {
    const user = await this.usersService.create({
      fullName: dto.fullName,
      email: dto.email,
      password: dto.password,
      role: Role.USER,
    });
    const accessToken = this.signToken(
      String(user._id),
      user.email,
      user.role,
    );
    return { accessToken, user };
  }

  async login(dto: LoginDto) {
    const userDoc = await this.usersService.findByEmailWithPassword(dto.email);
    if (!userDoc || !userDoc.isActive) {
      throw new UnauthorizedException('E-poçt və ya şifrə yanlışdır');
    }

    const isMatch = await bcrypt.compare(dto.password, userDoc.password);
    if (!isMatch) {
      throw new UnauthorizedException('E-poçt və ya şifrə yanlışdır');
    }

    const user = userDoc.toObject();
    delete (user as { password?: string }).password;

    const accessToken = this.signToken(
      String(user._id),
      user.email,
      user.role,
    );
    return { accessToken, user };
  }

  me(userId: string) {
    return this.usersService.findById(userId);
  }

  private signToken(userId: string, email: string, role: string) {
    return this.jwtService.sign({ sub: userId, email, role });
  }
}
