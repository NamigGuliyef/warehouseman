import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import {
  ApplyCourseDto,
  UpdateCourseApplicationDto,
} from './dto/apply-course.dto';
import { CreateCourseDto } from './dto/create-course.dto';
import { UpdateCourseDto } from './dto/update-course.dto';
import {
  CourseApplication,
  CourseApplicationDocument,
} from './schema/course-application.schema';
import { Payment, PaymentDocument } from '../payments/schema/payment.schema';
import { Course, CourseDocument } from './schema/course.schema';

@Injectable()
export class CoursesService {
  constructor(
    @InjectModel(Course.name) private courseModel: Model<CourseDocument>,
    @InjectModel(CourseApplication.name)
    private appModel: Model<CourseApplicationDocument>,
    @InjectModel(Payment.name) private paymentModel: Model<PaymentDocument>,
  ) {}

  findPublic() {
    return this.courseModel
      .find({ isActive: true })
      .select('-lessons.subtitles -lessons.content -lessons.practicals')
      .sort({ createdAt: -1 })
      .lean();
  }

  findAllAdmin() {
    return this.courseModel
      .find()
      .select('-lessons.subtitles -lessons.content -lessons.practicals')
      .sort({ createdAt: -1 })
      .lean();
  }

  async findByIdAdmin(id: string) {
    const course = await this.courseModel.findById(id).lean();
    if (!course) throw new NotFoundException('Kurs tapılmadı');
    return course;
  }

  async findBySlug(slug: string) {
    const course = await this.courseModel
      .findOneAndUpdate({ slug }, { $inc: { views: 1 } }, { new: true })
      .lean();
    if (!course) throw new NotFoundException('Kurs tapılmadı');
    return course;
  }

  private normalizeModuleQuizzes(
    raw?: { moduleTitle?: string; quizId?: string }[],
  ) {
    if (!Array.isArray(raw)) return [];
    return raw
      .filter(
        (item) =>
          item &&
          typeof item.moduleTitle === 'string' &&
          item.moduleTitle.trim() &&
          typeof item.quizId === 'string' &&
          Types.ObjectId.isValid(item.quizId.trim()),
      )
      .map((item) => ({
        moduleTitle: item.moduleTitle!.trim(),
        quizId: new Types.ObjectId(item.quizId!.trim()),
      }));
  }

  create(dto: CreateCourseDto) {
    const payload: Record<string, any> = { ...dto };
    if (dto.finalQuizId && Types.ObjectId.isValid(dto.finalQuizId.trim())) {
      payload.finalQuizId = new Types.ObjectId(dto.finalQuizId.trim());
    } else {
      delete payload.finalQuizId;
    }
    if ('moduleQuizzes' in dto) {
      payload.moduleQuizzes = this.normalizeModuleQuizzes(dto.moduleQuizzes);
    }
    return this.courseModel.create(payload);
  }

  async update(id: string, dto: UpdateCourseDto) {
    const setPayload: Record<string, any> = { ...dto };
    const updateOps: Record<string, any> = { $set: setPayload };

    if ('finalQuizId' in dto) {
      const raw = typeof dto.finalQuizId === 'string' ? dto.finalQuizId.trim() : '';
      if (raw && Types.ObjectId.isValid(raw)) {
        setPayload.finalQuizId = new Types.ObjectId(raw);
      } else {
        delete setPayload.finalQuizId;
        updateOps.$unset = { finalQuizId: 1 };
      }
    }

    if ('moduleQuizzes' in dto) {
      setPayload.moduleQuizzes = this.normalizeModuleQuizzes(dto.moduleQuizzes);
    }

    const updated = await this.courseModel
      .findByIdAndUpdate(id, updateOps, { new: true })
      .lean();
    if (!updated) throw new NotFoundException('Kurs tapılmadı');
    return updated;
  }

  async toggleStatus(id: string, isActive: boolean) {
    const updated = await this.courseModel
      .findByIdAndUpdate(id, { $set: { isActive } }, { new: true })
      .lean();
    if (!updated) throw new NotFoundException('Kurs tapılmadı');
    return updated;
  }

  async apply(slug: string, dto: ApplyCourseDto) {
    const course = await this.findBySlug(slug);
    const priceOption = course.prices.find((p) => p.id === dto.format);
    const courseObjId =
      course._id && Types.ObjectId.isValid(String(course._id))
        ? new Types.ObjectId(String(course._id))
        : undefined;
    return this.appModel.create({
      courseId: courseObjId,
      courseSlug: course.slug,
      courseTitle: course.title,
      firstName: dto.firstName,
      lastName: dto.lastName,
      phone: dto.phone,
      format: dto.format,
      price: dto.price ?? priceOption?.price ?? 0,
    });
  }

  findAllApplications() {
    return this.appModel.find().sort({ createdAt: -1 }).lean();
  }

  async updateApplication(id: string, dto: UpdateCourseApplicationDto) {
    const prev = await this.appModel.findById(id).lean();
    if (!prev) throw new NotFoundException('Müraciət tapılmadı');
    const updated = await this.appModel
      .findByIdAndUpdate(id, { $set: dto }, { new: true })
      .lean();
    if (!updated) throw new NotFoundException('Müraciət tapılmadı');
    if (
      dto.status === 'Ödənildi' &&
      prev.status !== 'Ödənildi' &&
      Number(updated.price) > 0
    ) {
      await this.paymentModel
        .create({
          title: `Kurs ödənişi — ${updated.courseTitle} (${updated.firstName} ${updated.lastName})`,
          amount: Number(updated.price),
          method: 'Kapital Bank (Onlayn kart)',
          status: 'Tamamlandı',
        })
        .catch(() => {});
    }
    return updated;
  }
}
