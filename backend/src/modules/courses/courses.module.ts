import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { Payment, PaymentSchema } from '../payments/schema/payment.schema';
import { CoursesController } from './courses.controller';
import { CoursesService } from './courses.service';
import {
  CourseApplication,
  CourseApplicationSchema,
} from './schema/course-application.schema';
import { Course, CourseSchema } from './schema/course.schema';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Course.name, schema: CourseSchema },
      { name: CourseApplication.name, schema: CourseApplicationSchema },
      { name: Payment.name, schema: PaymentSchema },
    ]),
  ],
  controllers: [CoursesController],
  providers: [CoursesService],
  exports: [CoursesService, MongooseModule],
})
export class CoursesModule {}
