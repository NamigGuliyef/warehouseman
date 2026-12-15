import { Body, Controller, Get, Param, Patch, Post, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Public } from '../../common/decorators/public.decorator';
import { Roles } from '../../common/decorators/roles.decorator';
import { PaginationQueryDto } from '../../common/dto/pagination-query.dto';
import { ToggleStatusDto } from '../../common/dto/toggle-status.dto';
import { Role } from '../../common/enums/role.enum';
import { BlogsService } from './blogs.service';
import { CreateBlogDto } from './dto/create-blog.dto';
import { UpdateBlogDto } from './dto/update-blog.dto';

@ApiTags('Blogs')
@Controller('blogs')
export class BlogsController {
  constructor(private readonly blogsService: BlogsService) {}

  @Public()
  @Get()
  @ApiOperation({ summary: 'Aktiv bloq məqalələri' })
  findPublic(@Query() query: PaginationQueryDto) {
    return this.blogsService.findPublic(query);
  }

  @ApiBearerAuth()
  @Roles(Role.ADMIN)
  @Get('admin')
  @ApiOperation({ summary: 'Bütün bloq məqalələri (Admin)' })
  findAllAdmin() {
    return this.blogsService.findAllAdmin();
  }

  @Public()
  @Get(':slug')
  @ApiOperation({ summary: 'Bloq detalı (baxış sayı +1)' })
  findBySlug(@Param('slug') slug: string) {
    return this.blogsService.findBySlug(slug);
  }

  @ApiBearerAuth()
  @Roles(Role.ADMIN)
  @Post()
  @ApiOperation({ summary: 'Yeni bloq yarat (Admin)' })
  create(@Body() dto: CreateBlogDto) {
    return this.blogsService.create(dto);
  }

  @ApiBearerAuth()
  @Roles(Role.ADMIN)
  @Patch(':id')
  @ApiOperation({ summary: 'Bloqu redaktə et (Admin)' })
  update(@Param('id') id: string, @Body() dto: UpdateBlogDto) {
    return this.blogsService.update(id, dto);
  }

  @ApiBearerAuth()
  @Roles(Role.ADMIN)
  @Patch(':id/status')
  @ApiOperation({ summary: 'Bloqu Aktiv/Deaktiv et (Admin)' })
  toggleStatus(@Param('id') id: string, @Body() dto: ToggleStatusDto) {
    return this.blogsService.toggleStatus(id, dto.isActive);
  }
}
