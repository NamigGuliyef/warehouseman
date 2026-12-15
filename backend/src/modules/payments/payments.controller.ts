import { Body, Controller, Get, Post } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import {
  CurrentUser,
  type JwtUserPayload,
} from '../../common/decorators/current-user.decorator';
import { Roles } from '../../common/decorators/roles.decorator';
import { Role } from '../../common/enums/role.enum';
import { CreatePaymentDto } from './dto/create-payment.dto';
import { PaymentsService } from './payments.service';

@ApiTags('Payments')
@ApiBearerAuth()
@Controller('payments')
export class PaymentsController {
  constructor(private readonly paymentsService: PaymentsService) {}

  @Get('my')
  @ApiOperation({ summary: 'İstifadəçinin öz ödəniş tarixçəsi' })
  findMy(@CurrentUser() user: JwtUserPayload) {
    return this.paymentsService.findByUser(user.userId);
  }

  @Get()
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'Bütün ödənişlər və ümumi dövriyyə (Admin)' })
  findAllAdmin() {
    return this.paymentsService.findAllAdmin();
  }

  @Post()
  @ApiOperation({ summary: 'Yeni ödəniş qeydi yarat' })
  create(@Body() dto: CreatePaymentDto, @CurrentUser() user: JwtUserPayload) {
    return this.paymentsService.create(dto, user.userId);
  }
}
