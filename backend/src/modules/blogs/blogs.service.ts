import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { PaginationQueryDto } from '../../common/dto/pagination-query.dto';
import { CreateBlogDto } from './dto/create-blog.dto';
import { UpdateBlogDto } from './dto/update-blog.dto';
import { Blog, BlogDocument } from './schema/blog.schema';

@Injectable()
export class BlogsService {
  constructor(@InjectModel(Blog.name) private blogModel: Model<BlogDocument>) {}

  async findPublic(query: PaginationQueryDto) {
    const page = query.page || 1;
    const limit = query.limit || 20;
    const filter: Record<string, any> = { isActive: true };
    if (query.search?.trim()) {
      const rx = new RegExp(query.search.trim(), 'i');
      filter.$or = [{ title: rx }, { excerpt: rx }, { category: rx }];
    }
    const [data, total] = await Promise.all([
      this.blogModel
        .find(filter)
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),
      this.blogModel.countDocuments(filter),
    ]);
    return { data, total, page, limit };
  }

  findAllAdmin() {
    return this.blogModel.find().sort({ createdAt: -1 }).lean();
  }

  async findBySlug(slug: string) {
    const blog = await this.blogModel
      .findOneAndUpdate(
        { slug },
        { $inc: { views: 1 } },
        // Baxış sayı updatedAt-ı dəyişməsin: sitemap-dakı lastmod ondan götürülür
        { new: true, timestamps: false },
      )
      .lean();
    if (!blog) throw new NotFoundException('Bloq məqaləsi tapılmadı');
    return blog;
  }

  create(dto: CreateBlogDto) {
    return this.blogModel.create(dto);
  }

  async update(id: string, dto: UpdateBlogDto) {
    const updated = await this.blogModel
      .findByIdAndUpdate(id, { $set: dto }, { new: true })
      .lean();
    if (!updated) throw new NotFoundException('Bloq məqaləsi tapılmadı');
    return updated;
  }

  async toggleStatus(id: string, isActive: boolean) {
    const updated = await this.blogModel
      .findByIdAndUpdate(id, { $set: { isActive } }, { new: true })
      .lean();
    if (!updated) throw new NotFoundException('Bloq məqaləsi tapılmadı');
    return updated;
  }
}
