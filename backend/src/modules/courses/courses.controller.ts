import { Body, Controller, Get, Param, Patch, Post } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Public } from '../../common/decorators/public.decorator';
import { Roles } from '../../common/decorators/roles.decorator';
import { ToggleStatusDto } from '../../common/dto/toggle-status.dto';
import { Role } from '../../common/enums/role.enum';
import { CoursesService } from './courses.service';
import {
  ApplyCourseDto,
  UpdateCourseApplicationDto,
} from './dto/apply-course.dto';
import { CreateCourseDto } from './dto/create-course.dto';
import { UpdateCourseDto } from './dto/update-course.dto';

@ApiTags('Courses')
@Controller('courses')
export class CoursesController {
  constructor(private readonly coursesService: CoursesService) {}

  @Public()
  @Get()
  @ApiOperation({ summary: 'Aktiv kursların siyahısı' })
  findPublic() {
    return this.coursesService.findPublic();
  }

  @ApiBearerAuth()
  @Roles(Role.ADMIN)
  @Get('admin')
  @ApiOperation({ summary: 'Bütün kurslar (Admin — yüngül siyahı)' })
  findAllAdmin() {
    return this.coursesService.findAllAdmin();
  }

  @ApiBearerAuth()
  @Roles(Role.ADMIN)
  @Get('admin/:id')
  @ApiOperation({ summary: 'Tək kursun tam məlumatları (Admin redaktə üçün)' })
  findByIdAdmin(@Param('id') id: string) {
    return this.coursesService.findByIdAdmin(id);
  }

  @ApiBearerAuth()
  @Roles(Role.ADMIN)
  @Get('applications/all')
  @ApiOperation({ summary: 'Bütün kurs müraciətləri (Admin)' })
  findAllApplications() {
    return this.coursesService.findAllApplications();
  }

  @ApiBearerAuth()
  @Roles(Role.ADMIN)
  @Patch('applications/:id')
  @ApiOperation({ summary: 'Kurs müraciətinin statusunu / aktivliyini yenilə (Admin)' })
  updateApplication(
    @Param('id') id: string,
    @Body() dto: UpdateCourseApplicationDto,
  ) {
    return this.coursesService.updateApplication(id, dto);
  }

  @Public()
  @Get(':slug')
  @ApiOperation({ summary: 'Kursun detalları' })
  findBySlug(@Param('slug') slug: string) {
    return this.coursesService.findBySlug(slug);
  }

  @ApiBearerAuth()
  @Roles(Role.ADMIN)
  @Post()
  @ApiOperation({ summary: 'Yeni kurs yarat (Admin)' })
  create(@Body() dto: CreateCourseDto) {
    return this.coursesService.create(dto);
  }

  @ApiBearerAuth()
  @Roles(Role.ADMIN)
  @Patch(':id')
  @ApiOperation({ summary: 'Kursu redaktə et (Admin)' })
  update(@Param('id') id: string, @Body() dto: UpdateCourseDto) {
    return this.coursesService.update(id, dto);
  }

  @ApiBearerAuth()
  @Roles(Role.ADMIN)
  @Patch(':id/status')
  @ApiOperation({ summary: 'Kursu Aktiv/Deaktiv et (Admin)' })
  toggleStatus(@Param('id') id: string, @Body() dto: ToggleStatusDto) {
    return this.coursesService.toggleStatus(id, dto.isActive);
  }

  @Public()
  @Post(':slug/apply')
  @ApiOperation({ summary: 'Kursa qeydiyyat müraciəti' })
  apply(@Param('slug') slug: string, @Body() dto: ApplyCourseDto) {
    return this.coursesService.apply(slug, dto);
  }
}
