import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectConnection, InjectModel } from '@nestjs/mongoose';
import * as bcrypt from 'bcrypt';
import { Connection, Model, Types } from 'mongoose';
import { Role } from '../../common/enums/role.enum';
import { Blog, BlogDocument } from '../blogs/schema/blog.schema';
import {
  CourseApplication,
  CourseApplicationDocument,
} from '../courses/schema/course-application.schema';
import { Course, CourseDocument } from '../courses/schema/course.schema';
import { Cv, CvDocument } from '../cvs/schema/cv.schema';
import { Payment, PaymentDocument } from '../payments/schema/payment.schema';
import { Quiz, QuizDocument } from '../quizzes/schema/quiz.schema';
import { User, UserDocument } from '../users/schema/user.schema';
import { Vacancy, VacancyDocument } from '../vacancies/schema/vacancy.schema';
import { SettingsService } from '../settings/settings.service';
import { XpConfigService } from '../xp-config/xp-config.service';

@Injectable()
export class AdminService implements OnModuleInit {
  private readonly logger = new Logger(AdminService.name);

  constructor(
    @InjectConnection() private readonly connection: Connection,
    @InjectModel(User.name) private userModel: Model<UserDocument>,
    @InjectModel(Vacancy.name) private vacancyModel: Model<VacancyDocument>,
    @InjectModel(Cv.name) private cvModel: Model<CvDocument>,
    @InjectModel(Course.name) private courseModel: Model<CourseDocument>,
    @InjectModel(CourseApplication.name)
    private courseAppModel: Model<CourseApplicationDocument>,
    @InjectModel(Blog.name) private blogModel: Model<BlogDocument>,
    @InjectModel(Quiz.name) private quizModel: Model<QuizDocument>,
    @InjectModel(Payment.name) private paymentModel: Model<PaymentDocument>,
    private readonly xpConfigService: XpConfigService,
    private readonly settingsService: SettingsService,
    private readonly configService: ConfigService,
  ) {}

  private toValidObjectId(val: unknown): Types.ObjectId | null {
    if (val instanceof Types.ObjectId) return val;
    if (typeof val === 'string' && /^[0-9a-fA-F]{24}$/.test(val.trim())) {
      return new Types.ObjectId(val.trim());
    }
    return null;
  }

  private async normalizeDatabaseObjectIds() {
    const db = this.connection.db;
    if (!db) return;

    const fkFields = ['userId', 'createdBy', 'vacancyId', 'quizId', 'courseId', 'finalQuizId'];
    const subArrayFields = ['duration', 'lessons', 'prices', 'levels', 'achievements'];
    const collections = await db.listCollections().toArray();

    for (const colInfo of collections) {
      const col = db.collection(colInfo.name);
      const docs = await col.find({}).toArray();

      for (const doc of docs) {
        let needsReplace = false;
        const setUpdates: Record<string, any> = {};

        // 1. Normalize foreign key references (string -> ObjectId)
        for (const fk of fkFields) {
          if (typeof doc[fk] === 'string') {
            const converted = this.toValidObjectId(doc[fk]);
            if (converted) {
              doc[fk] = converted;
              setUpdates[fk] = converted;
            }
          }
        }

        // 2. Normalize subdocument array _id fields (string -> ObjectId)
        for (const arrField of subArrayFields) {
          if (Array.isArray(doc[arrField])) {
            let arrChanged = false;
            const nextArr = doc[arrField].map((item: any) => {
              if (item && typeof item === 'object' && typeof item._id === 'string') {
                const converted =
                  this.toValidObjectId(item._id) || new Types.ObjectId();
                arrChanged = true;
                return { ...item, _id: converted };
              }
              return item;
            });
            if (arrChanged) {
              doc[arrField] = nextArr;
              setUpdates[arrField] = nextArr;
            }
          }
        }

        // 3. If root _id itself is stored as a string, replace document with real ObjectId _id
        if (typeof doc._id === 'string') {
          const oldId = doc._id;
          const newId = this.toValidObjectId(oldId) || new Types.ObjectId();
          needsReplace = true;
          const cloned = { ...doc, _id: newId };
          const existsTarget = await col.findOne({ _id: newId as any });
          if (!existsTarget) {
            await col.insertOne(cloned as any);
          }
          await col.deleteOne({ _id: oldId as any });
        } else if (Object.keys(setUpdates).length > 0 && !needsReplace) {
          await col.updateOne({ _id: doc._id }, { $set: setUpdates });
        }
      }
    }

    // 4. Backfill missing userId (as ObjectId) on existing CVs, Vacancies, and Payments created while logged in
    const allUsers = await this.userModel.find().lean();
    for (const u of allUsers) {
      const uObjId = new Types.ObjectId(String(u._id));
      const emailRx = u.email
        ? new RegExp(
            `^${u.email.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`,
            'i',
          )
        : null;
      const nameParts = (u.fullName || '').trim().split(/\s+/).filter(Boolean);
      const firstRx = nameParts[0]
        ? new RegExp(
            `^${nameParts[0].replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`,
            'i',
          )
        : null;

      const cvOrConditions: Record<string, any>[] = [];
      if (emailRx) cvOrConditions.push({ 'form.email': emailRx });
      if (firstRx) cvOrConditions.push({ 'form.firstName': firstRx });

      if (cvOrConditions.length > 0) {
        await this.cvModel
          .updateMany(
            {
              $and: [
                { $or: [{ userId: { $exists: false } }, { userId: null }] },
                { $or: cvOrConditions },
              ],
            },
            { $set: { userId: uObjId } },
          )
          .catch(() => {});
      }

      if (emailRx) {
        await this.vacancyModel
          .updateMany(
            {
              $and: [
                { $or: [{ createdBy: { $exists: false } }, { createdBy: null }] },
                { email: emailRx },
              ],
            },
            { $set: { createdBy: uObjId } },
          )
          .catch(() => {});
      }
    }
  }

  async onModuleInit() {
    try {
      await this.normalizeDatabaseObjectIds();

      const adminEmail = 'admin@warehouseman.az';
      const exists = await this.userModel.exists({ email: adminEmail });
      const adminPassword = this.configService.get<string>('ADMIN_PASSWORD');
      if (!exists && !adminPassword) {
        this.logger.warn('ADMIN_PASSWORD təyin edilməyib, default ADMIN yaradılmadı');
      } else if (!exists && adminPassword) {
        const hashedPassword = await bcrypt.hash(adminPassword, 10);
        await this.userModel.create({
          fullName: 'Platforma Admini',
          email: adminEmail,
          password: hashedPassword,
          role: Role.ADMIN,
          isActive: true,
        });
        this.logger.log(`Default ADMIN yaradıldı: ${adminEmail}`);
      }

      const courseExists = await this.courseModel.exists({
        slug: 'anbar-idareetmesi',
      });
      if (!courseExists) {
        await this.courseModel.create({
          slug: 'anbar-idareetmesi',
          category: 'Anbar İdarəetməsi',
          title: 'Anbar İdarəetməsi',
          subtitle: 'Warehouse Management',
          image: '/assets/courses/anbar-idareetmesi.jpg',
          video: '/assets/courses/kurs2.mp4',
          instructor: 'Nizami Məmmədov',
          instructorExperience: '20 illik təcrübə',
          certificate: true,
          address: 'RST Global Business & Logistics Center (Ulduz m.)',
          whatsapp: '+994 99 219 14 18',
          goal: [
            'Təlimin əsas məqsədi iştirakçılara anbar təsərrüfatının təşkili və idarə edilməsi, mal-material ehtiyatlarının uçotu, qəbulu, saxlanılması, hərəkəti və buraxılışı, inventarizasiya, sənədləşmə, maddi məsuliyyət üzrə nəzəri və praktiki biliklər verməkdir.',
          ],
          duration: [
            { label: 'Ümumi tədris müddəti', value: '18 saat' },
            { label: 'Dərslərin sayı', value: '12 dərs' },
            { label: 'Bir dərsin müddəti', value: '90 dəqiqə' },
            { label: 'Tədris forması', value: 'Online və Offline' },
            { label: 'Tədris dili', value: 'Azərbaycan dili' },
          ],
          prices: [
            { id: 'eyani', label: 'Əyani', price: 250 },
            { id: 'online', label: 'Online', price: 200 },
          ],
          paymentNote:
            'Ödəniş Kapital Bank vasitəsilə, kartla onlayn. www.warehouseman.az',
          paymentUrl: 'https://www.warehouseman.az',
          isActive: true,
        });
      }

      await this.xpConfigService.getConfig();
      await this.settingsService.getSettings();
    } catch (err) {
      this.logger.warn(`Seed zamanı xəbərdarlıq: ${(err as Error).message}`);
    }
  }

  async getDashboardStats() {
    const [
      usersTotal,
      usersActive,
      vacanciesTotal,
      vacanciesActive,
      cvsTotal,
      cvsActive,
      coursesTotal,
      coursesActive,
      courseAppsTotal,
      blogsTotal,
      blogsActive,
      quizzesTotal,
      quizzesActive,
      payments,
    ] = await Promise.all([
      this.userModel.countDocuments(),
      this.userModel.countDocuments({ isActive: true }),
      this.vacancyModel.countDocuments(),
      this.vacancyModel.countDocuments({ isActive: true }),
      this.cvModel.countDocuments(),
      this.cvModel.countDocuments({ isActive: true }),
      this.courseModel.countDocuments(),
      this.courseModel.countDocuments({ isActive: true }),
      this.courseAppModel.countDocuments(),
      this.blogModel.countDocuments(),
      this.blogModel.countDocuments({ isActive: true }),
      this.quizModel.countDocuments(),
      this.quizModel.countDocuments({ isActive: true }),
      this.paymentModel.find().lean(),
    ]);

    const totalRevenue = payments.reduce((sum, p) => sum + (p.amount || 0), 0);

    return {
      users: { total: usersTotal, active: usersActive },
      vacancies: { total: vacanciesTotal, active: vacanciesActive },
      cvs: { total: cvsTotal, active: cvsActive },
      courses: {
        total: coursesTotal,
        active: coursesActive,
        applications: courseAppsTotal,
      },
      blogs: { total: blogsTotal, active: blogsActive },
      quizzes: { total: quizzesTotal, active: quizzesActive },
      payments: { count: payments.length, totalRevenue },
    };
  }
}
