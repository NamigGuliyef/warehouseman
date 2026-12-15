import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsArray, IsOptional, IsString, ValidateNested } from 'class-validator';

class ChatHistoryItemDto {
  @ApiProperty({ example: 'user', enum: ['user', 'model'] })
  @IsString()
  role: 'user' | 'model';

  @ApiProperty({ example: 'EOQ necə hesablanır?' })
  @IsString()
  text: string;
}

export class ChatMessageDto {
  @ApiProperty({
    example: '1000 m² anbarda 5 mərtəbəli rəf sistemində təxminən neçə palet yerləşər?',
  })
  @IsString()
  message: string;

  @ApiPropertyOptional({ type: [ChatHistoryItemDto] })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ChatHistoryItemDto)
  history?: ChatHistoryItemDto[];
}
