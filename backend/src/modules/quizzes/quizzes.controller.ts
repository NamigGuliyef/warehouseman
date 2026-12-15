import { Body, Controller, Get, Param, Patch, Post } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import {
  CurrentUser,
  type JwtUserPayload,
} from '../../common/decorators/current-user.decorator';
import { Public } from '../../common/decorators/public.decorator';
import { Roles } from '../../common/decorators/roles.decorator';
import { ToggleStatusDto } from '../../common/dto/toggle-status.dto';
import { Role } from '../../common/enums/role.enum';
import { CreateQuizDto } from './dto/create-quiz.dto';
import { SubmitAttemptDto } from './dto/submit-attempt.dto';
import { UpdateQuizDto } from './dto/update-quiz.dto';
import { QuizzesService } from './quizzes.service';

@ApiTags('Quizzes')
@Controller('quizzes')
export class QuizzesController {
  constructor(private readonly quizzesService: QuizzesService) {}

  @Public()
  @Get()
  @ApiOperation({ summary: 'Aktiv testlər siyahısı' })
  findPublic() {
    return this.quizzesService.findPublic();
  }

  @ApiBearerAuth()
  @Roles(Role.ADMIN)
  @Get('admin')
  @ApiOperation({ summary: 'Bütün testlər (Admin)' })
  findAllAdmin() {
    return this.quizzesService.findAllAdmin();
  }

  @Public()
  @Get('leaderboard')
  @ApiOperation({ summary: 'Canlı XP reytinqi' })
  leaderboard() {
    return this.quizzesService.leaderboard();
  }

  @ApiBearerAuth()
  @Get('attempts/my')
  @ApiOperation({ summary: 'İstifadəçinin öz test nəticələri' })
  findMyAttempts(@CurrentUser() user: JwtUserPayload) {
    return this.quizzesService.findMyAttempts(user.userId);
  }

  @Public()
  @Post(':id/view')
  @ApiOperation({ summary: 'Test baxış sayını +1 artır' })
  incrementView(@Param('id') id: string) {
    return this.quizzesService.incrementView(id);
  }

  @ApiBearerAuth()
  @Post(':id/attempts')
  @ApiOperation({ summary: 'Test nəticəsini göndər və XP hesabla' })
  submitAttempt(
    @Param('id') id: string,
    @CurrentUser() user: JwtUserPayload,
    @Body() dto: SubmitAttemptDto,
  ) {
    return this.quizzesService.submitAttempt(id, user.userId, dto);
  }

  @ApiBearerAuth()
  @Roles(Role.ADMIN)
  @Post()
  @ApiOperation({ summary: 'Yeni test yarat (Admin)' })
  create(@Body() dto: CreateQuizDto) {
    return this.quizzesService.create(dto);
  }

  @ApiBearerAuth()
  @Roles(Role.ADMIN)
  @Patch(':id')
  @ApiOperation({ summary: 'Testi və sualları redaktə et (Admin)' })
  update(@Param('id') id: string, @Body() dto: UpdateQuizDto) {
    return this.quizzesService.update(id, dto);
  }

  @ApiBearerAuth()
  @Roles(Role.ADMIN)
  @Patch(':id/status')
  @ApiOperation({ summary: 'Testi Aktiv/Deaktiv et (Admin)' })
  toggleStatus(@Param('id') id: string, @Body() dto: ToggleStatusDto) {
    return this.quizzesService.toggleStatus(id, dto.isActive);
  }
}
