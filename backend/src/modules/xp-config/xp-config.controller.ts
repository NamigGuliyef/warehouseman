import { Body, Controller, Get, Patch } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Public } from '../../common/decorators/public.decorator';
import { Roles } from '../../common/decorators/roles.decorator';
import { Role } from '../../common/enums/role.enum';
import { UpdateXpConfigDto } from './dto/update-xp-config.dto';
import { XpConfigService } from './xp-config.service';

@ApiTags('XP Config')
@Controller('xp-config')
export class XpConfigController {
  constructor(private readonly xpConfigService: XpConfigService) {}

  @Public()
  @Get()
  @ApiOperation({ summary: 'XP səviyyələri və nailiyyətlər' })
  getConfig() {
    return this.xpConfigService.getConfig();
  }

  @ApiBearerAuth()
  @Roles(Role.ADMIN)
  @Patch()
  @ApiOperation({ summary: 'XP səviyyələri və nailiyyətləri yenilə (Admin)' })
  updateConfig(@Body() dto: UpdateXpConfigDto) {
    return this.xpConfigService.updateConfig(dto);
  }
}
