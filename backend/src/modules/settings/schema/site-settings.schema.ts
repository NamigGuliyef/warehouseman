import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type SiteSettingsDocument = HydratedDocument<SiteSettings>;

@Schema({ timestamps: true })
export class SiteSettings {
  @Prop({ default: 'singleton', unique: true })
  key: string;

  @Prop({ type: Object, default: {} })
  homeSections: Record<string, boolean>;

  @Prop({ type: Object, default: {} })
  navbarItems: Record<string, boolean>;

  @Prop({ type: Object, default: {} })
  contact: Record<string, string>;

  @Prop({ type: Object, default: {} })
  about: Record<string, string>;
}

export const SiteSettingsSchema = SchemaFactory.createForClass(SiteSettings);
