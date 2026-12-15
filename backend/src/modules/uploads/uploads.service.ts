import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import * as fs from 'fs';
import * as path from 'path';
import sharp = require('sharp');

export type UploadImageFolder =
  | 'avatars'
  | 'users'
  | 'logos'
  | 'courses'
  | 'blogs'
  | 'cv'
  | 'advertisement';

const IMAGE_PRESETS: Record<
  UploadImageFolder,
  { width: number; height: number; fit: 'cover' | 'inside'; quality: number }
> = {
  avatars: { width: 300, height: 300, fit: 'cover', quality: 80 },
  users: { width: 400, height: 400, fit: 'cover', quality: 82 },
  cv: { width: 400, height: 400, fit: 'cover', quality: 82 },
  logos: { width: 400, height: 400, fit: 'inside', quality: 85 },
  advertisement: { width: 400, height: 400, fit: 'inside', quality: 85 },
  courses: { width: 1200, height: 800, fit: 'inside', quality: 85 },
  blogs: { width: 1200, height: 675, fit: 'cover', quality: 82 },
};

@Injectable()
export class UploadsService {
  private readonly publicAssetsDir = path.resolve(
    process.cwd(),
    '..',
    'public',
    'assets',
  );
  private readonly privateUploadsDir = path.join(process.cwd(), 'uploads');

  private ensureDir(base: string, subFolder: string) {
    const dir = path.join(base, subFolder);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    return dir;
  }

  async saveOptimizedImage(
    file: Express.Multer.File,
    folder: UploadImageFolder = 'blogs',
  ) {
    if (!file) throw new BadRequestException('Şəkil faylı göndərilməyib');
    const safeFolder: UploadImageFolder = IMAGE_PRESETS[folder]
      ? folder
      : 'blogs';
    const preset = IMAGE_PRESETS[safeFolder];
    const dir = this.ensureDir(this.publicAssetsDir, safeFolder);
    const fileName = `${Date.now()}-${Math.round(Math.random() * 1e6)}.webp`;
    const fullPath = path.join(dir, fileName);

    await sharp(file.buffer)
      .resize(preset.width, preset.height, {
        fit: preset.fit,
        withoutEnlargement: true,
      })
      .webp({ quality: preset.quality })
      .toFile(fullPath);

    return {
      url: `/assets/${safeFolder}/${fileName}`,
      fileName,
      format: 'webp',
    };
  }

  async saveRawFile(
    file: Express.Multer.File,
    subFolder: 'videos' | 'cvs',
  ) {
    if (!file) throw new BadRequestException('Fayl göndərilməyib');
    const isPublicVideo = subFolder === 'videos';
    const dir = this.ensureDir(
      isPublicVideo ? this.publicAssetsDir : this.privateUploadsDir,
      subFolder,
    );
    const ext = path.extname(file.originalname || '').toLowerCase() || '.bin';
    const fileName = `${Date.now()}-${Math.round(Math.random() * 1e6)}${ext}`;
    const fullPath = path.join(dir, fileName);
    await fs.promises.writeFile(fullPath, file.buffer);

    return {
      url: isPublicVideo
        ? `/assets/${subFolder}/${fileName}`
        : `/uploads/${subFolder}/${fileName}`,
      fileName,
      originalName: file.originalname,
    };
  }

  /** CV faylları açıq verilmir, yalnız admin endpoint-i bu yoldan oxuyur. */
  getCvFilePath(fileName: string) {
    if (!/^\d+-\d+\.[a-z0-9]+$/.test(fileName)) {
      throw new NotFoundException('CV faylı tapılmadı');
    }
    const fullPath = path.join(this.privateUploadsDir, 'cvs', fileName);
    if (!fs.existsSync(fullPath)) {
      throw new NotFoundException('CV faylı tapılmadı');
    }
    return fullPath;
  }

  async saveCourseLessonFile(file: Express.Multer.File) {
    if (!file) throw new BadRequestException('Fayl göndərilməyib');
    const dir = this.ensureDir(
      this.publicAssetsDir,
      path.join('courses', 'files'),
    );

    // Multer sometimes provides UTF-8 filenames decoded as latin1
    let decodedOriginal = file.originalname || 'file.xlsx';
    try {
      const reDecoded = Buffer.from(decodedOriginal, 'latin1').toString('utf8');
      if (reDecoded && !reDecoded.includes('\uFFFD')) {
        decodedOriginal = reDecoded;
      }
    } catch {
      // keep original
    }

    const parsed = path.parse(path.basename(decodedOriginal));
    const ext = (parsed.ext || '.xlsx').toLowerCase().replace(/[^a-z0-9.]/g, '');
    const safeBase = (parsed.name || 'ders_fayli')
      .trim()
      .replace(/[<>:"/\\|?*\x00-\x1F]+/g, '')
      .replace(/\s+/g, '_')
      .replace(/_+/g, '_')
      .replace(/^_+|_+$/g, '') || `ders_fayli_${Date.now()}`;

    const fileName = `${safeBase}${ext || '.xlsx'}`;
    const fullPath = path.join(dir, fileName);
    await fs.promises.writeFile(fullPath, file.buffer);

    return {
      url: `/assets/courses/files/${fileName}`,
      fileName,
      originalName: decodedOriginal,
    };
  }
}
