import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsArray,
  IsBoolean,
  IsOptional,
  IsString,
} from 'class-validator';

export class CreateCourseDto {
  @ApiProperty({ example: 'anbar-idareetmesi' })
  @IsString()
  slug: string;

  @ApiPropertyOptional({ example: 'Anbar İdarəetməsi' })
  @IsOptional()
  @IsString()
  category?: string;

  @ApiProperty({ example: 'Anbar İdarəetməsi' })
  @IsString()
  title: string;

  @ApiPropertyOptional({ example: 'Warehouse Management' })
  @IsOptional()
  @IsString()
  subtitle?: string;

  @ApiPropertyOptional({ example: '/uploads/courses/anbar.webp' })
  @IsOptional()
  @IsString()
  image?: string;

  @ApiPropertyOptional({ example: '/uploads/videos/kurs2.mp4' })
  @IsOptional()
  @IsString()
  video?: string;

  @ApiPropertyOptional({ example: 'Nizami Məmmədov' })
  @IsOptional()
  @IsString()
  instructor?: string;

  @ApiPropertyOptional({ example: '20 illik təcrübə' })
  @IsOptional()
  @IsString()
  instructorExperience?: string;

  @ApiPropertyOptional({ default: true })
  @IsOptional()
  @IsBoolean()
  certificate?: boolean;

  @ApiPropertyOptional({
    example: 'RST Global Business & Logistics Center (Ulduz m.)',
  })
  @IsOptional()
  @IsString()
  address?: string;

  @ApiPropertyOptional({ example: '+994 99 219 14 18' })
  @IsOptional()
  @IsString()
  whatsapp?: string;

  @ApiPropertyOptional({ type: [String] })
  @IsOptional()
  @IsArray()
  goal?: string[];

  @ApiPropertyOptional({
    example: [{ label: 'Ümumi tədris müddəti', value: '18 saat' }],
  })
  @IsOptional()
  @IsArray()
  duration?: { label: string; value: string }[];

  @ApiPropertyOptional({ type: [String] })
  @IsOptional()
  @IsArray()
  topics?: string[];

  @ApiPropertyOptional({ type: [String] })
  @IsOptional()
  @IsArray()
  practicals?: string[];

  @ApiPropertyOptional({ default: false })
  @IsOptional()
  @IsBoolean()
  isFree?: boolean;

  @ApiPropertyOptional({
    example: [
      {
        id: 'les-1',
        title: 'Anbar proseslərinə giriş',
        duration: '15 dəq',
        videoUrl: '/uploads/videos/ders1.mp4',
        subtitles: 'Salam, bu dərsdə anbar qəbul mərhələsini öyrənəcəyik...',
        content: 'Dərsin əsas qeydləri...',
        practicals: ['SUM funksiyası ilə anbar qalıqlarının cəmlənməsi'],
        attachmentUrl: '/assets/courses/files/tapsiriq_1.xlsx',
        attachmentNote: 'Faylı yükləyin və Satış vərəqində SUM hesablamasını tamamlayın.',
        moduleTitle: 'Modul 1: Başlanğıc',
        isPreview: true,
      },
    ],
  })
  @IsOptional()
  @IsArray()
  lessons?: {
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

  @ApiPropertyOptional({
    description: 'Hər modul üçün ayrıca bağlı test siyahısı',
    example: [{ moduleTitle: 'Modul 1: Başlanğıc', quizId: '665f...' }],
  })
  @IsOptional()
  @IsArray()
  moduleQuizzes?: {
    moduleTitle: string;
    quizId: string;
  }[];

  @ApiPropertyOptional({
    example: [
      { id: 'eyani', label: 'Əyani', price: 250 },
      { id: 'online', label: 'Online', price: 200 },
    ],
  })
  @IsOptional()
  @IsArray()
  prices?: { id: 'eyani' | 'online'; label: string; price: number }[];

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  paymentNote?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  paymentUrl?: string;

  @ApiPropertyOptional({
    description: 'Kursa bağlı yekun testin MongoDB _id-si (Quiz)',
  })
  @IsOptional()
  @IsString()
  finalQuizId?: string;
}
