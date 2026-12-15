import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { PaginationQueryDto } from '../../common/dto/pagination-query.dto';
import { CreateCvDto } from './dto/create-cv.dto';
import { UpdateCvDto } from './dto/update-cv.dto';
import { Payment, PaymentDocument } from '../payments/schema/payment.schema';
import { Cv, CvDocument } from './schema/cv.schema';

@Injectable()
export class CvsService {
  constructor(
    @InjectModel(Cv.name) private cvModel: Model<CvDocument>,
    @InjectModel(Payment.name) private paymentModel: Model<PaymentDocument>,
  ) {}

  async create(dto: CreateCvDto, userId?: string) {
    const userObjId =
      userId && Types.ObjectId.isValid(userId)
        ? new Types.ObjectId(userId)
        : undefined;
    const created = await this.cvModel.create({ ...dto, userId: userObjId });
    // Ödənişsiz: CV/elan yerləşdirilməsi üçün ödəniş qeydi yaradılmır.
    return created;
  }

  async findPublic(query: PaginationQueryDto) {
    const page = query.page || 1;
    const limit = query.limit || 20;
    const filter: Record<string, any> = {
      isActive: true,
      moderationStatus: 'Aktiv',
    };
    if (query.search?.trim()) {
      const rx = new RegExp(query.search.trim(), 'i');
      filter.$or = [
        { 'form.firstName': rx },
        { 'form.lastName': rx },
        { 'form.position': rx },
        { 'form.city': rx },
      ];
    }
    const [data, total] = await Promise.all([
      this.cvModel
        .find(filter)
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),
      this.cvModel.countDocuments(filter),
    ]);
    return { data, total, page, limit };
  }

  async findByUser(userId: string, userEmail?: string) {
    const userObjId = Types.ObjectId.isValid(userId)
      ? new Types.ObjectId(userId)
      : null;

    // Əgər istifadəçi daha əvvəl @Public() marşrutda userId yazılmadan öz e-poçtu ilə CV yaradıbsa, avtomatik onun ObjectId-sinə bağla
    if (userObjId && userEmail?.trim()) {
      await this.cvModel
        .updateMany(
          {
            $and: [
              { $or: [{ userId: { $exists: false } }, { userId: null }] },
              {
                'form.email': new RegExp(
                  `^${userEmail.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`,
                  'i',
                ),
              },
            ],
          },
          { $set: { userId: userObjId } },
        )
        .catch(() => {});
    }

    const filter = userObjId
      ? { $or: [{ userId: userObjId }, { userId: userId as any }] }
      : { userId };

    return this.cvModel.find(filter).sort({ createdAt: -1 }).lean();
  }

  findAllAdmin() {
    return this.cvModel.find().sort({ createdAt: -1 }).lean();
  }

  async update(id: string, dto: UpdateCvDto) {
    const updated = await this.cvModel
      .findByIdAndUpdate(id, { $set: dto }, { new: true })
      .lean();
    if (!updated) throw new NotFoundException('CV tapılmadı');
    return updated;
  }

  async incrementView(
    id: string,
    viewerUserId?: string,
    viewerEmail?: string,
  ) {
    if (!Types.ObjectId.isValid(id)) return { views: 0 };
    const existing = await this.cvModel.findById(id).lean();
    if (!existing) return { views: 0 };

    const isOwnerById =
      Boolean(viewerUserId) &&
      Boolean(existing.userId) &&
      String(existing.userId) === String(viewerUserId);
    const isOwnerByEmail =
      Boolean(viewerEmail?.trim()) &&
      Boolean((existing.form as any)?.email?.trim()) &&
      String((existing.form as any).email)
        .trim()
        .toLowerCase() === viewerEmail!.trim().toLowerCase();

    if (isOwnerById || isOwnerByEmail) {
      return { views: existing.views ?? 0 };
    }

    const updated = await this.cvModel
      .findByIdAndUpdate(id, { $inc: { views: 1 } }, { new: true })
      .lean();
    return { views: updated?.views ?? 0 };
  }

  async toggleStatus(id: string, isActive: boolean) {
    const updated = await this.cvModel
      .findByIdAndUpdate(id, { $set: { isActive } }, { new: true })
      .lean();
    if (!updated) throw new NotFoundException('CV tapılmadı');
    return updated;
  }
}
