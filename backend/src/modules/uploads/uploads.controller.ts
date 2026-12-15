import {
  Controller,
  Get,
  Param,
  Post,
  Query,
  Res,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import {
  ApiBearerAuth,
  ApiBody,
  ApiConsumes,
  ApiOperation,
  ApiQuery,
  ApiTags,
} from '@nestjs/swagger';
import type { Response } from 'express';
import { memoryStorage } from 'multer';
import { Public } from '../../common/decorators/public.decorator';
import { Roles } from '../../common/decorators/roles.decorator';
import { Role } from '../../common/enums/role.enum';
import { UploadImageFolder, UploadsService } from './uploads.service';

@ApiTags('Uploads')
@Controller('uploads')
export class UploadsController {
  constructor(private readonly uploadsService: UploadsService) {}

  @Public()
  @Post('image')
  @ApiConsumes('multipart/form-data')
  @ApiQuery({
    name: 'folder',
    required: false,
    enum: ['avatars', 'users', 'logos', 'courses', 'blogs', 'cv', 'advertisement'],
  })
  @ApiBody({
    schema: {
      type: 'object',
      properties: { file: { type: 'string', format: 'binary' } },
    },
  })
  @ApiOperation({ summary: 'Şəkil yüklə və sharp ilə WebP formatında kiçilt' })
  @UseInterceptors(
    FileInterceptor('file', {
      storage: memoryStorage(),
      limits: { fileSize: 10 * 1024 * 1024 },
    }),
  )
  uploadImage(
    @UploadedFile() file: Express.Multer.File,
    @Query('folder') folder: UploadImageFolder = 'blogs',
  ) {
    return this.uploadsService.saveOptimizedImage(file, folder);
  }

  @ApiBearerAuth()
  @Roles(Role.ADMIN)
  @Post('video')
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: { file: { type: 'string', format: 'binary' } },
    },
  })
  @ApiOperation({ summary: 'Kurs videosu yüklə (MP4, Admin)' })
  @UseInterceptors(
    FileInterceptor('file', {
      storage: memoryStorage(),
      limits: { fileSize: 50 * 1024 * 1024 },
    }),
  )
  uploadVideo(@UploadedFile() file: Express.Multer.File) {
    return this.uploadsService.saveRawFile(file, 'videos');
  }

  @ApiBearerAuth()
  @Roles(Role.ADMIN)
  @Post('course-file')
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: { file: { type: 'string', format: 'binary' } },
    },
  })
  @ApiOperation({
    summary: 'Kurs dərsi üçün tapşırıq/material faylı yüklə (Admin)',
  })
  @UseInterceptors(
    FileInterceptor('file', {
      storage: memoryStorage(),
      limits: { fileSize: 25 * 1024 * 1024 },
    }),
  )
  uploadCourseFile(@UploadedFile() file: Express.Multer.File) {
    return this.uploadsService.saveCourseLessonFile(file);
  }

  @Public()
  @Post('cv-file')
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: { file: { type: 'string', format: 'binary' } },
    },
  })
  @ApiOperation({ summary: 'Vakansiya müraciəti üçün CV faylı yüklə (PDF/DOCX)' })
  @UseInterceptors(
    FileInterceptor('file', {
      storage: memoryStorage(),
      limits: { fileSize: 5 * 1024 * 1024 },
    }),
  )
  uploadCvFile(@UploadedFile() file: Express.Multer.File) {
    return this.uploadsService.saveRawFile(file, 'cvs');
  }

  @ApiBearerAuth()
  @Roles(Role.ADMIN)
  @Get('cvs/:fileName')
  @ApiOperation({ summary: 'Müraciətə əlavə olunmuş CV faylını endir (Admin)' })
  downloadCvFile(@Param('fileName') fileName: string, @Res() res: Response) {
    const fullPath = this.uploadsService.getCvFilePath(fileName);
    res.setHeader('Cache-Control', 'private, no-store');
    res.download(fullPath, fileName);
  }
}
