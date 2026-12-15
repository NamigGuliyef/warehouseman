import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { UpdateSettingsDto } from './dto/update-settings.dto';
import {
  SiteSettings,
  SiteSettingsDocument,
} from './schema/site-settings.schema';

const DEFAULT_SETTINGS = {
  key: 'singleton',
  homeSections: {
    companies: true,
    vacancies: true,
    cvAndCourses: true,
    aiAssistant: true,
    calculators: true,
    tests: true,
    leaderboard: true,
    blogs: true,
    author: true,
  },
  navbarItems: {
    courses: true,
    vacancies: true,
    cvDatabase: true,
    createCv: true,
    createAd: true,
    about: true,
    contact: true,
  },
  contact: {
    address: 'RST Global | Business & Logistics Center (Ulduz metrosunun çıxışı)',
    phone: '+994 99 219 14 18',
    whatsapp: '+994 99 219 14 18',
    email: 'info@warehouseman.az',
  },
  about: {
    title: 'Warehouseman.az — Vakansiyalar, CV, Elanlar və Bloqlar',
    subtitle: 'Vakansiyalar, CV bazası, iş elanları və bloq məqalələri bir mərkəzdə.',
    mission:
      'Azərbaycanda anbar təsərrüfatı sahəsində çalışan mütəxəssislərin peşəkar inkişafını dəstəkləmək.',
  },
};

@Injectable()
export class SettingsService {
  constructor(
    @InjectModel(SiteSettings.name)
    private settingsModel: Model<SiteSettingsDocument>,
  ) {}

  async getSettings() {
    const doc = await this.settingsModel.findOne({ key: 'singleton' }).lean();
    if (doc) return doc;
    const created = await this.settingsModel.create(DEFAULT_SETTINGS);
    return created.toObject();
  }

  updateSettings(dto: UpdateSettingsDto) {
    return this.settingsModel
      .findOneAndUpdate(
        { key: 'singleton' },
        { $set: dto },
        { new: true, upsert: true },
      )
      .lean();
  }
}
