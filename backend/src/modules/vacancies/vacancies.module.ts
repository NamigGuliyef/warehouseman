import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { Payment, PaymentSchema } from '../payments/schema/payment.schema';
import {
  VacancyApplication,
  VacancyApplicationSchema,
} from './schema/vacancy-application.schema';
import { VacancyView, VacancyViewSchema } from './schema/vacancy-view.schema';
import { Vacancy, VacancySchema } from './schema/vacancy.schema';
import { VacanciesController } from './vacancies.controller';
import { VacanciesService } from './vacancies.service';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Vacancy.name, schema: VacancySchema },
      { name: VacancyApplication.name, schema: VacancyApplicationSchema },
      { name: VacancyView.name, schema: VacancyViewSchema },
      { name: Payment.name, schema: PaymentSchema },
    ]),
  ],
  controllers: [VacanciesController],
  providers: [VacanciesService],
  exports: [VacanciesService, MongooseModule],
})
export class VacanciesModule {}
