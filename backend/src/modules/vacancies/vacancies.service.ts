import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Cron, CronExpression } from '@nestjs/schedule';
import { Model, Types } from 'mongoose';
import { PaginationQueryDto } from '../../common/dto/pagination-query.dto';
import { ApplyVacancyDto } from './dto/apply-vacancy.dto';
import { CreateVacancyDto } from './dto/create-vacancy.dto';
import { UpdateVacancyDto } from './dto/update-vacancy.dto';
import {
  VacancyApplication,
  VacancyApplicationDocument,
} from './schema/vacancy-application.schema';
import { Payment, PaymentDocument } from '../payments/schema/payment.schema';
import {
  VacancyView,
  VacancyViewDocument,
} from './schema/vacancy-view.schema';
import { Vacancy, VacancyDocument } from './schema/vacancy.schema';

@Injectable()
export class VacanciesService {
  constructor(
    @InjectModel(Vacancy.name) private vacancyModel: Model<VacancyDocument>,
    @InjectModel(VacancyApplication.name)
    private appModel: Model<VacancyApplicationDocument>,
    @InjectModel(VacancyView.name)
    private viewModel: Model<VacancyViewDocument>,
    @InjectModel(Payment.name) private paymentModel: Model<PaymentDocument>,
  ) {}

  async getAllViews(): Promise<Record<string, number>> {
    const docs = await this.viewModel.find().lean();
    const map: Record<string, number> = {};
    for (const d of docs) {
      map[d.key] = d.views || 0;
    }
    return map;
  }

  async trackView(key: string) {
    const safeKey = String(key || '').trim().slice(0, 200);
    if (!safeKey) return { views: 0 };
    const doc = await this.viewModel
      .findOneAndUpdate(
        { key: safeKey },
        { $inc: { views: 1 } },
        { new: true, upsert: true },
      )
      .lean();
    return { key: safeKey, views: doc?.views ?? 1 };
  }

  async create(dto: CreateVacancyDto, userId?: string) {
    const userObjId =
      userId && Types.ObjectId.isValid(userId)
        ? new Types.ObjectId(userId)
        : undefined;
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 30);
    const created = await this.vacancyModel.create({
      ...dto,
      createdBy: userObjId,
      isInternal: true,
      source: 'warehouseman.az',
      expiresAt,
    });
    // Ödənişsiz: CV/elan yerləşdirilməsi üçün ödəniş qeydi yaradılmır.
    return created;
  }

  async findPublic(query: PaginationQueryDto) {
    const page = query.page || 1;
    const limit = query.limit || 20;
    const filter: Record<string, any> = { isActive: true };
    if (query.search?.trim()) {
      const rx = new RegExp(query.search.trim(), 'i');
      filter.$or = [{ position: rx }, { companyName: rx }, { city: rx }];
    }
    const [data, total] = await Promise.all([
      this.vacancyModel
        .find(filter)
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),
      this.vacancyModel.countDocuments(filter),
    ]);
    return { data, total, page, limit };
  }

  findAllAdmin() {
    return this.vacancyModel.find().sort({ createdAt: -1 }).lean();
  }

  async findByUser(userId: string, userEmail?: string) {
    const userObjId = Types.ObjectId.isValid(userId)
      ? new Types.ObjectId(userId)
      : null;

    if (userObjId && userEmail?.trim()) {
      await this.vacancyModel
        .updateMany(
          {
            $and: [
              { $or: [{ createdBy: { $exists: false } }, { createdBy: null }] },
              {
                email: new RegExp(
                  `^${userEmail.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`,
                  'i',
                ),
              },
            ],
          },
          { $set: { createdBy: userObjId } },
        )
        .catch(() => {});
    }

    const filter = userObjId
      ? { $or: [{ createdBy: userObjId }, { createdBy: userId as any }] }
      : { createdBy: userId };

    return this.vacancyModel.find(filter).sort({ createdAt: -1 }).lean();
  }

  async findOne(id: string) {
    const item = await this.vacancyModel.findById(id).lean();
    if (!item) throw new NotFoundException('Vakansiya tapılmadı');
    return item;
  }

  async update(id: string, dto: UpdateVacancyDto) {
    const updated = await this.vacancyModel
      .findByIdAndUpdate(id, { $set: dto }, { new: true })
      .lean();
    if (!updated) throw new NotFoundException('Vakansiya tapılmadı');
    return updated;
  }

  async toggleStatus(id: string, isActive: boolean) {
    const updated = await this.vacancyModel
      .findByIdAndUpdate(id, { $set: { isActive } }, { new: true })
      .lean();
    if (!updated) throw new NotFoundException('Vakansiya tapılmadı');
    return updated;
  }

  async apply(vacancyId: string, dto: ApplyVacancyDto) {
    await this.findOne(vacancyId);
    const vacObjId = Types.ObjectId.isValid(vacancyId)
      ? new Types.ObjectId(vacancyId)
      : vacancyId;
    return this.appModel.create({ ...dto, vacancyId: vacObjId });
  }

  findApplications(vacancyId: string) {
    const vacObjId = Types.ObjectId.isValid(vacancyId)
      ? new Types.ObjectId(vacancyId)
      : vacancyId;
    return this.appModel
      .find({ vacancyId: vacObjId })
      .sort({ createdAt: -1 })
      .lean();
  }

  @Cron(CronExpression.EVERY_DAY_AT_MIDNIGHT)
  async deactivateExpiredVacancies() {
    await this.vacancyModel.updateMany(
      { isActive: true, expiresAt: { $lt: new Date() } },
      { $set: { isActive: false } },
    );
  }
}
