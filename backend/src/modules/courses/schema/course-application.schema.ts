import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

export type CourseApplicationDocument = HydratedDocument<CourseApplication>;

@Schema({ timestamps: true })
export class CourseApplication {
  @Prop({ type: Types.ObjectId, ref: 'Course', index: true })
  courseId?: Types.ObjectId;

  @Prop({ required: true, index: true })
  courseSlug: string;

  @Prop({ required: true })
  courseTitle: string;

  @Prop({ required: true })
  firstName: string;

  @Prop({ required: true })
  lastName: string;

  @Prop({ required: true })
  phone: string;

  @Prop({ type: String, enum: ['eyani', 'online'], required: true })
  format: 'eyani' | 'online';

  @Prop({ required: true })
  price: number;

  @Prop({
    type: String,
    enum: ['Yeni', 'Əlaqə saxlanıldı', 'Ödənildi'],
    default: 'Yeni',
  })
  status: 'Yeni' | 'Əlaqə saxlanıldı' | 'Ödənildi';

  @Prop({ default: true, index: true })
  isActive: boolean;
}

export const CourseApplicationSchema =
  SchemaFactory.createForClass(CourseApplication);
