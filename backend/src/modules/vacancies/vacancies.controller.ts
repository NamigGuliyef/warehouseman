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
import { ApplyVacancyDto } from './dto/apply-vacancy.dto';
import { CreateVacancyDto } from './dto/create-vacancy.dto';
import { UpdateVacancyDto } from './dto/update-vacancy.dto';
import { VacanciesService } from './vacancies.service';

@ApiTags('Vacancies')
@Controller('vacancies')
export class VacanciesController {
  constructor(private readonly vacanciesService: VacanciesService) {}

  @Public()
  @Get()
  @ApiOperation({ summary: 'Aktiv vakansiyalar siyahısı (tarixə görə)' })
  findPublic(@Query() query: PaginationQueryDto) {
    return this.vacanciesService.findPublic(query);
  }

  @ApiBearerAuth()
  @Get('my')
  @ApiOperation({ summary: 'İstifadəçinin öz elanları' })
  findMy(@CurrentUser() user: JwtUserPayload) {
    return this.vacanciesService.findByUser(user.userId, user.email);
  }

  @ApiBearerAuth()
  @Roles(Role.ADMIN)
  @Get('admin')
  @ApiOperation({ summary: 'Bütün vakansiyalar (Admin)' })
  findAllAdmin() {
    return this.vacanciesService.findAllAdmin();
  }

  @Public()
  @Get('views/all')
  @ApiOperation({ summary: 'Bütün vakansiyaların baxış sayları' })
  getAllViews() {
    return this.vacanciesService.getAllViews();
  }

  @Public()
  @Post('views/track')
  @ApiOperation({ summary: 'Vakansiya baxış sayını +1 artır' })
  trackView(@Body('key') key: string) {
    return this.vacanciesService.trackView(key);
  }

  @Public()
  @Get(':id')
  @ApiOperation({ summary: 'Daxili vakansiya detalları' })
  findOne(@Param('id') id: string) {
    return this.vacanciesService.findOne(id);
  }

  @Public()
  @Post()
  @ApiOperation({ summary: 'Yeni daxili vakansiya elanı yarat' })
  create(@Body() dto: CreateVacancyDto, @CurrentUser() user?: JwtUserPayload) {
    return this.vacanciesService.create(dto, user?.userId);
  }

  @ApiBearerAuth()
  @Roles(Role.ADMIN)
  @Patch(':id')
  @ApiOperation({ summary: 'Vakansiyanı redaktə et (Admin)' })
  update(@Param('id') id: string, @Body() dto: UpdateVacancyDto) {
    return this.vacanciesService.update(id, dto);
  }

  @ApiBearerAuth()
  @Roles(Role.ADMIN)
  @Patch(':id/status')
  @ApiOperation({ summary: 'Vakansiyanı Aktiv/Deaktiv et (Admin)' })
  toggleStatus(@Param('id') id: string, @Body() dto: ToggleStatusDto) {
    return this.vacanciesService.toggleStatus(id, dto.isActive);
  }

  @Public()
  @Post(':id/apply')
  @ApiOperation({ summary: 'Daxili vakansiyaya müraciət et' })
  apply(@Param('id') id: string, @Body() dto: ApplyVacancyDto) {
    return this.vacanciesService.apply(id, dto);
  }

  @ApiBearerAuth()
  @Roles(Role.ADMIN)
  @Get(':id/applications')
  @ApiOperation({ summary: 'Vakansiyaya gələn müraciətlər (Admin)' })
  findApplications(@Param('id') id: string) {
    return this.vacanciesService.findApplications(id);
  }
}
