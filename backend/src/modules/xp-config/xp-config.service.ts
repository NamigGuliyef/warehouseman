import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { UpdateXpConfigDto } from './dto/update-xp-config.dto';
import { XpConfig, XpConfigDocument } from './schema/xp-config.schema';

export const DEFAULT_LEVELS = [
  { id: 'lvl-1', title: 'Namizəd', minXp: 0, targetXp: 1000, active: true },
  { id: 'lvl-2', title: 'Anbar Operatoru', minXp: 1000, targetXp: 2500, active: true },
  { id: 'lvl-3', title: 'Anbar Mütəxəssisi', minXp: 2500, targetXp: 4500, active: true },
  { id: 'lvl-4', title: 'Baş Anbardar', minXp: 4500, targetXp: 7000, active: true },
  { id: 'lvl-5', title: 'Anbar Meneceri', minXp: 7000, targetXp: 10000, active: true },
  { id: 'lvl-6', title: 'Ekspert', minXp: 10000, targetXp: 15000, active: true },
];

export const DEFAULT_ACHIEVEMENTS = [
  {
    id: 'ach-1',
    title: 'İlk Addım',
    description: 'İlk anbar testini uğurla tamamla',
    requiredXp: 250,
    bonusXp: 100,
    badgeColor: 'bronze',
    icon: 'box',
    active: true,
  },
  {
    id: 'ach-2',
    title: 'WMS Ustası',
    description: 'Ümumi 2,500 XP toplayaraq mütəxəssis səviyyəsinə çat',
    requiredXp: 2500,
    bonusXp: 300,
    badgeColor: 'emerald',
    icon: 'shield',
    active: true,
  },
  {
    id: 'ach-3',
    title: 'Qızıl Anbardar',
    description: '5,000+ XP ilə liderlər cədvəlində fərqlən',
    requiredXp: 5000,
    bonusXp: 500,
    badgeColor: 'amber',
    icon: 'trophy',
    active: true,
  },
  {
    id: 'ach-4',
    title: 'Anbar Eksperti',
    description: '10,000+ XP ilə ən yüksək ekspert statusunu qazan',
    requiredXp: 10000,
    bonusXp: 1000,
    badgeColor: 'slate',
    icon: 'crown',
    active: true,
  },
];

@Injectable()
export class XpConfigService {
  constructor(
    @InjectModel(XpConfig.name) private xpConfigModel: Model<XpConfigDocument>,
  ) {}

  async getConfig() {
    const doc = await this.xpConfigModel.findOne({ key: 'singleton' }).lean();
    if (doc) return doc;
    const created = await this.xpConfigModel.create({
      key: 'singleton',
      defaultQuestionXp: 50,
      passingScore: 80,
      passingBonusXp: 200,
      levels: DEFAULT_LEVELS,
      achievements: DEFAULT_ACHIEVEMENTS,
    });
    return created.toObject();
  }

  updateConfig(dto: UpdateXpConfigDto) {
    return this.xpConfigModel
      .findOneAndUpdate(
        { key: 'singleton' },
        { $set: dto },
        { new: true, upsert: true },
      )
      .lean();
  }
}
