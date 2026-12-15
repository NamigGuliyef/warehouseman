import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

export type CourseDocument = HydratedDocument<Course>;

@Schema({ timestamps: true })
export class Course {
  @Prop({ required: true, unique: true, trim: true })
  slug: string;

  @Prop({ default: 'Anbar İdarəetməsi' })
  category: string;

  @Prop({ required: true, trim: true })
  title: string;

  @Prop({ default: '' })
  subtitle: string;

  @Prop({ default: '' })
  image: string;

  @Prop({ default: '' })
  video: string;

  @Prop({ default: '' })
  instructor: string;

  @Prop({ default: '' })
  instructorExperience: string;

  @Prop({ default: true })
  certificate: boolean;

  @Prop({ default: '' })
  address: string;

  @Prop({ default: '' })
  whatsapp: string;

  @Prop({ type: [String], default: [] })
  goal: string[];

  @Prop({ type: [{ label: String, value: String }], default: [] })
  duration: { label: string; value: string }[];

  @Prop({ type: [String], default: [] })
  topics: string[];

  @Prop({ type: [String], default: [] })
  practicals: string[];

  @Prop({ default: false, index: true })
  isFree: boolean;

  @Prop({
    type: [
      {
        id: String,
        title: String,
        duration: String,
        videoUrl: String,
        subtitles: String,
        content: String,
        practicals: [String],
        attachmentUrl: String,
        attachmentNote: String,
        moduleTitle: String,
        isPreview: Boolean,
      },
    ],
    default: [],
  })
  lessons: {
    id: string;
    title: string;
    duration?: string;
    videoUrl?: string;
    subtitles?: string;
    content?: string;
    practicals?: string[];
    attachmentUrl?: string;
    attachmentNote?: string;
    moduleTitle?: string;
    isPreview?: boolean;
  }[];

  @Prop({
    type: [
      {
        moduleTitle: String,
        quizId: { type: Types.ObjectId, ref: 'Quiz' },
      },
    ],
    default: [],
  })
  moduleQuizzes?: {
    moduleTitle: string;
    quizId: Types.ObjectId;
  }[];

  @Prop({ type: [{ id: String, label: String, price: Number }], default: [] })
  prices: { id: 'eyani' | 'online'; label: string; price: number }[];

  @Prop({ default: '' })
  paymentNote: string;

  @Prop({ default: '' })
  paymentUrl: string;

  @Prop({ type: Types.ObjectId, ref: 'Quiz', required: false })
  finalQuizId?: Types.ObjectId;

  @Prop({ default: 0 })
  views: number;

  @Prop({ default: true, index: true })
  isActive: boolean;
}

export const CourseSchema = SchemaFactory.createForClass(Course);
