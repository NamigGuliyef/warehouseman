import { Body, Controller, Get, Param, Patch } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import {
  CurrentUser,
  type JwtUserPayload,
} from '../../common/decorators/current-user.decorator';
import { Roles } from '../../common/decorators/roles.decorator';
import { ToggleStatusDto } from '../../common/dto/toggle-status.dto';
import { Role } from '../../common/enums/role.enum';
import { UpdateUserDto } from './dto/update-user.dto';
import { UsersService } from './users.service';

@ApiTags('Users')
@ApiBearerAuth()
@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Patch('me')
  @ApiOperation({ summary: 'Cari istifadəçinin profilini yenilə' })
  updateMe(@CurrentUser() user: JwtUserPayload, @Body() dto: UpdateUserDto) {
    return this.usersService.updateProfile(user.userId, dto);
  }

  @Get()
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'Bütün istifadəçilərin siyahısı (Admin)' })
  findAll() {
    return this.usersService.findAll();
  }

  @Patch(':id/status')
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'İstifadəçini Aktiv/Deaktiv et (Admin)' })
  toggleStatus(@Param('id') id: string, @Body() dto: ToggleStatusDto) {
    return this.usersService.toggleStatus(id, dto.isActive);
  }
}
