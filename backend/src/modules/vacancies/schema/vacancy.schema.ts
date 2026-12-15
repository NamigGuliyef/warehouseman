import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

export type VacancyDocument = HydratedDocument<Vacancy>;

@Schema({ timestamps: true })
export class Vacancy {
  @Prop({ type: Types.ObjectId, ref: 'User' })
  createdBy?: Types.ObjectId;

  @Prop({ required: true, trim: true })
  position: string;

  @Prop({ required: true, trim: true })
  companyName: string;

  @Prop({ default: '' })
  companyLogo: string;

  @Prop({ default: 'Bakı' })
  city: string;

  @Prop({ default: 'Razılaşma yolu ilə' })
  salary: string;

  @Prop({ default: '' })
  education: string;

  @Prop({ default: '' })
  experience: string;

  @Prop({ default: '' })
  gender: string;

  @Prop({ default: '' })
  ageRange: string;

  @Prop({ default: 'Tam ştat' })
  schedule: string;

  @Prop({ default: '' })
  descriptionHtml: string;

  @Prop({ default: '' })
  contactPerson: string;

  @Prop({ default: '' })
  phone: string;

  @Prop({ default: '' })
  email: string;

  @Prop({ default: true })
  isInternal: boolean;

  @Prop({ default: 'warehouseman.az' })
  source: string;

  @Prop({ default: '' })
  sourceUrl: string;

  @Prop({
    type: String,
    enum: ['Aktiv', 'Moderator yoxlanışında'],
    default: 'Aktiv',
  })
  moderationStatus: 'Aktiv' | 'Moderator yoxlanışında';

  @Prop({ type: Date })
  expiresAt: Date;

  @Prop({ default: true, index: true })
  isActive: boolean;
}

export const VacancySchema = SchemaFactory.createForClass(Vacancy);
VacancySchema.index({ createdAt: -1 });
