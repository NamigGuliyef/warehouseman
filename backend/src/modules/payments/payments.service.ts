import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { CreatePaymentDto } from './dto/create-payment.dto';
import { Payment, PaymentDocument } from './schema/payment.schema';

@Injectable()
export class PaymentsService {
  constructor(
    @InjectModel(Payment.name) private paymentModel: Model<PaymentDocument>,
  ) {}

  create(dto: CreatePaymentDto, userId?: string) {
    const userObjId =
      userId && Types.ObjectId.isValid(userId)
        ? new Types.ObjectId(userId)
        : undefined;
    return this.paymentModel.create({ ...dto, userId: userObjId });
  }

  findByUser(userId: string) {
    const userObjId = Types.ObjectId.isValid(userId)
      ? new Types.ObjectId(userId)
      : userId;
    return this.paymentModel
      .find({ userId: userObjId })
      .sort({ createdAt: -1 })
      .lean();
  }

  async findAllAdmin() {
    const items = await this.paymentModel.find().sort({ createdAt: -1 }).lean();
    const totalRevenue = items.reduce((s, p) => s + (p.amount || 0), 0);
    return { totalRevenue, count: items.length, items };
  }
}
