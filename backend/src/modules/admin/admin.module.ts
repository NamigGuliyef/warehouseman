import { Module } from '@nestjs/common';
import { BlogsModule } from '../blogs/blogs.module';
import { CoursesModule } from '../courses/courses.module';
import { CvsModule } from '../cvs/cvs.module';
import { PaymentsModule } from '../payments/payments.module';
import { QuizzesModule } from '../quizzes/quizzes.module';
import { SettingsModule } from '../settings/settings.module';
import { UsersModule } from '../users/users.module';
import { VacanciesModule } from '../vacancies/vacancies.module';
import { XpConfigModule } from '../xp-config/xp-config.module';
import { AdminController } from './admin.controller';
import { AdminService } from './admin.service';

@Module({
  imports: [
    UsersModule,
    VacanciesModule,
    CvsModule,
    CoursesModule,
    BlogsModule,
    QuizzesModule,
    PaymentsModule,
    XpConfigModule,
    SettingsModule,
  ],
  controllers: [AdminController],
  providers: [AdminService],
})
export class AdminModule {}
