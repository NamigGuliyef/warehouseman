import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

export type CvDocument = HydratedDocument<Cv>;

@Schema({ timestamps: true })
export class Cv {
  @Prop({ type: Types.ObjectId, ref: 'User' })
  userId?: Types.ObjectId;

  @Prop({ default: 'navy-sidebar' })
  templateId: string;

  @Prop({ default: '' })
  formattedBirthDate: string;

  @Prop({
    type: String,
    enum: ['Aktiv', 'Moderator yoxlanışında'],
    default: 'Aktiv',
  })
  moderationStatus: 'Aktiv' | 'Moderator yoxlanışında';

  @Prop({ type: Object, required: true })
  form: Record<string, any>;

  @Prop({ default: 0 })
  views: number;

  @Prop({ default: true, index: true })
  isActive: boolean;
}

export const CvSchema = SchemaFactory.createForClass(Cv);
CvSchema.index({ createdAt: -1 });
