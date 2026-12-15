import { Body, Controller, Post } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import { Public } from '../../common/decorators/public.decorator';
import { AiAssistantService } from './ai-assistant.service';
import { ChatMessageDto } from './dto/chat-message.dto';
import { GenerateBlogDto } from './dto/generate-blog.dto';
import { GenerateQuizDto } from './dto/generate-quiz.dto';
import { TranslateBatchDto } from './dto/translate-batch.dto';

@ApiTags('AI Assistant')
@Controller('ai-assistant')
export class AiAssistantController {
  constructor(private readonly aiAssistantService: AiAssistantService) {}

  @Public()
  @Throttle({ default: { limit: 20, ttl: 60000 } })
  @Post('chat')
  @ApiOperation({
    summary: 'Açıq AI Anbar Meneceri köməkçisi (Gemini API)',
  })
  chat(@Body() dto: ChatMessageDto) {
    return this.aiAssistantService.chat(dto);
  }

  @Public()
  @Throttle({ default: { limit: 20, ttl: 60000 } })
  @Post('generate-quiz')
  @ApiOperation({
    summary: 'Seçilmiş anbar mövzusu üzrə AI ilə təsadüfi situasiya testi yaradır',
  })
  generateQuiz(@Body() dto: GenerateQuizDto) {
    return this.aiAssistantService.generateQuiz(dto);
  }

  @Public()
  @Throttle({ default: { limit: 20, ttl: 60000 } })
  @Post('generate-blog')
  @ApiOperation({
    summary: 'Başlıq və kateqoriyaya əsasən AI ilə anbar bloq məqaləsi yaradır',
  })
  generateBlog(@Body() dto: GenerateBlogDto) {
    return this.aiAssistantService.generateBlog(dto);
  }

  @Public()
  @Throttle({ default: { limit: 60, ttl: 60000 } })
  @Post('translate-batch')
  @ApiOperation({
    summary: 'Dinamik baza mətnlərini (vakansiya, kurs, bloq, CV) EN və ya RU dilinə tərcümə edir',
  })
  translateBatch(@Body() dto: TranslateBatchDto) {
    return this.aiAssistantService.translateBatch(dto);
  }
}
