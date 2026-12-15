import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type XpConfigDocument = HydratedDocument<XpConfig>;

@Schema({ timestamps: true })
export class XpConfig {
  @Prop({ default: 'singleton', unique: true })
  key: string;

  @Prop({ default: 50 })
  defaultQuestionXp: number;

  @Prop({ default: 80 })
  passingScore: number;

  @Prop({ default: 200 })
  passingBonusXp: number;

  @Prop({
    type: [
      {
        id: String,
        title: String,
        minXp: Number,
        targetXp: Number,
        active: Boolean,
      },
    ],
    default: [],
  })
  levels: {
    id: string;
    title: string;
    minXp: number;
    targetXp: number;
    active: boolean;
  }[];

  @Prop({
    type: [
      {
        id: String,
        title: String,
        description: String,
        requiredXp: Number,
        bonusXp: Number,
        badgeColor: String,
        icon: String,
        active: Boolean,
      },
    ],
    default: [],
  })
  achievements: {
    id: string;
    title: string;
    description: string;
    requiredXp: number;
    bonusXp: number;
    badgeColor: string;
    icon?: string;
    active: boolean;
  }[];
}

export const XpConfigSchema = SchemaFactory.createForClass(XpConfig);
