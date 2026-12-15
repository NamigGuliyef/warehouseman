import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type VacancyViewDocument = HydratedDocument<VacancyView>;

@Schema({ timestamps: true })
export class VacancyView {
  @Prop({ required: true, unique: true, index: true })
  key: string;

  @Prop({ default: 0 })
  views: number;
}

export const VacancyViewSchema = SchemaFactory.createForClass(VacancyView);
