import { Body, Controller, Get, Param, Patch, Post, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import {
  CurrentUser,
  type JwtUserPayload,
} from '../../common/decorators/current-user.decorator';
import { Public } from '../../common/decorators/public.decorator';
import { Roles } from '../../common/decorators/roles.decorator';
import { PaginationQueryDto } from '../../common/dto/pagination-query.dto';
import { ToggleStatusDto } from '../../common/dto/toggle-status.dto';
import { Role } from '../../common/enums/role.enum';
import { CreateCvDto } from './dto/create-cv.dto';
import { UpdateCvDto } from './dto/update-cv.dto';
import { CvsService } from './cvs.service';

@ApiTags('CVs')
@Controller('cvs')
export class CvsController {
  constructor(private readonly cvsService: CvsService) {}

  @Public()
  @Get()
  @ApiOperation({ summary: 'Aktiv CV bazası' })
  findPublic(@Query() query: PaginationQueryDto) {
    return this.cvsService.findPublic(query);
  }

  @ApiBearerAuth()
  @Get('my')
  @ApiOperation({ summary: 'İstifadəçinin öz CV-ləri' })
  findMy(@CurrentUser() user: JwtUserPayload) {
    return this.cvsService.findByUser(user.userId, user.email);
  }

  @ApiBearerAuth()
  @Roles(Role.ADMIN)
  @Get('admin')
  @ApiOperation({ summary: 'Bütün CV-lər (Admin)' })
  findAllAdmin() {
    return this.cvsService.findAllAdmin();
  }

  @Public()
  @Post()
  @ApiOperation({ summary: 'Yeni CV yarat' })
  create(@Body() dto: CreateCvDto, @CurrentUser() user?: JwtUserPayload) {
    return this.cvsService.create(dto, user?.userId);
  }

  @Public()
  @Post(':id/view')
  @ApiOperation({ summary: 'CV baxış sayını +1 artır (yalnız kənar baxışlar)' })
  incrementView(
    @Param('id') id: string,
    @CurrentUser() user?: JwtUserPayload,
  ) {
    return this.cvsService.incrementView(id, user?.userId, user?.email);
  }

  @ApiBearerAuth()
  @Roles(Role.ADMIN)
  @Patch(':id')
  @ApiOperation({ summary: 'CV moderasiya statusunu yenilə (Admin)' })
  update(@Param('id') id: string, @Body() dto: UpdateCvDto) {
    return this.cvsService.update(id, dto);
  }

  @ApiBearerAuth()
  @Roles(Role.ADMIN)
  @Patch(':id/status')
  @ApiOperation({ summary: 'CV-ni Aktiv/Deaktiv et (Admin)' })
  toggleStatus(@Param('id') id: string, @Body() dto: ToggleStatusDto) {
    return this.cvsService.toggleStatus(id, dto.isActive);
  }
}
