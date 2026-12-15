import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

export type PaymentDocument = HydratedDocument<Payment>;

@Schema({ timestamps: true })
export class Payment {
  @Prop({ type: Types.ObjectId, ref: 'User', index: true })
  userId?: Types.ObjectId;

  @Prop({ required: true })
  title: string;

  @Prop({ required: true })
  amount: number;

  @Prop({ default: 'Kapital Bank (Onlayn kart)' })
  method: string;

  @Prop({ default: 'Tamamlandı' })
  status: string;
}

export const PaymentSchema = SchemaFactory.createForClass(Payment);
