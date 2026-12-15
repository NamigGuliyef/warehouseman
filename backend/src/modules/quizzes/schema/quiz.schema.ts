import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type QuizDocument = HydratedDocument<Quiz>;

@Schema({ _id: false })
export class QuizQuestionItem {
  @Prop({ required: true })
  id: string;

  @Prop({ required: true })
  question: string;

  @Prop({ type: [String], required: true })
  options: string[];

  @Prop({ required: true })
  correctIndex: number;

  @Prop({ default: '' })
  explanation: string;

  @Prop({ default: 50 })
  xpPoints: number;

  @Prop({ default: true })
  isActive: boolean;
}

@Schema({ timestamps: true })
export class Quiz {
  @Prop({ required: true, trim: true })
  title: string;

  @Prop({ default: '' })
  subtitle: string;

  @Prop({ default: 'Anbar İdarəetməsi' })
  category: string;

  @Prop({
    type: String,
    enum: ['Başlanğıc', 'Orta', 'Peşəkar'],
    default: 'Orta',
  })
  difficulty: 'Başlanğıc' | 'Orta' | 'Peşəkar';

  @Prop({ default: 10 })
  durationMinutes: number;

  @Prop({ default: 80 })
  passingScore: number;

  @Prop({ default: 0 })
  participantsCount: number;

  @Prop({ default: 0 })
  views: number;

  @Prop({ type: [QuizQuestionItem], default: [] })
  questions: QuizQuestionItem[];

  @Prop({ default: true, index: true })
  isActive: boolean;
}

export const QuizSchema = SchemaFactory.createForClass(Quiz);
