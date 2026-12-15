import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type BlogDocument = HydratedDocument<Blog>;

@Schema({ timestamps: true })
export class Blog {
  @Prop({ required: true, unique: true, trim: true })
  slug: string;

  @Prop({ required: true, trim: true })
  title: string;

  @Prop({ default: '' })
  excerpt: string;

  @Prop({ default: '' })
  content: string;

  @Prop({ default: 'Anbar İdarəedilməsi (WMS)' })
  category: string;

  @Prop({ default: 'Anbar' })
  badge: string;

  @Prop({ default: '5 dəq oxu' })
  readTime: string;

  @Prop({ default: '' })
  image: string;

  @Prop({ default: 'Namiq Quliyev' })
  authorName: string;

  @Prop({ default: '/assets/design/namiq-avatar.png' })
  authorAvatar: string;

  @Prop({ default: 0 })
  views: number;

  @Prop({ type: [String], default: [] })
  tags: string[];

  @Prop({ default: true, index: true })
  isActive: boolean;
}

export const BlogSchema = SchemaFactory.createForClass(Blog);
BlogSchema.index({ createdAt: -1 });
