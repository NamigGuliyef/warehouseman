import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

export type VacancyApplicationDocument = HydratedDocument<VacancyApplication>;

@Schema({ timestamps: true })
export class VacancyApplication {
  @Prop({ type: Types.ObjectId, ref: 'Vacancy', required: true, index: true })
  vacancyId: Types.ObjectId;

  @Prop({ required: true })
  fullName: string;

  @Prop({ required: true })
  phone: string;

  @Prop({ required: true })
  email: string;

  @Prop({ default: '' })
  note: string;

  @Prop({ default: '' })
  cvFileUrl: string;

  @Prop({ default: true, index: true })
  isActive: boolean;
}

export const VacancyApplicationSchema =
  SchemaFactory.createForClass(VacancyApplication);
