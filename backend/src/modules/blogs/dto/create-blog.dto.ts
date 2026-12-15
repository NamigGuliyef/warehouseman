import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsArray, IsOptional, IsString } from 'class-validator';

export class CreateBlogDto {
  @ApiProperty({ example: 'wms-anbar-idareetmesi' })
  @IsString()
  slug: string;

  @ApiProperty({ example: 'WMS Sistemlərinin Anbar Səmərəliliyinə Təsiri' })
  @IsString()
  title: string;

  @ApiPropertyOptional({ example: 'Qısa xülasə mətni...' })
  @IsOptional()
  @IsString()
  excerpt?: string;

  @ApiPropertyOptional({ example: '<p>Tiptap HTML məqalə mətni...</p>' })
  @IsOptional()
  @IsString()
  content?: string;

  @ApiPropertyOptional({ example: 'Anbar İdarəedilməsi (WMS)' })
  @IsOptional()
  @IsString()
  category?: string;

  @ApiPropertyOptional({ example: 'WMS' })
  @IsOptional()
  @IsString()
  badge?: string;

  @ApiPropertyOptional({ example: '5 dəq oxu' })
  @IsOptional()
  @IsString()
  readTime?: string;

  @ApiPropertyOptional({ example: '/uploads/blogs/cover.webp' })
  @IsOptional()
  @IsString()
  image?: string;

  @ApiPropertyOptional({ type: [String], example: ['WMS', 'Anbar'] })
  @IsOptional()
  @IsArray()
  tags?: string[];
}
