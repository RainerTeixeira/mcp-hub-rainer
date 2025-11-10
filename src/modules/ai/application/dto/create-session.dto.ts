import {
  IsString,
  IsNotEmpty,
  IsEnum,
  IsOptional,
  IsNumber,
  Min,
  Max,
  IsBoolean,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { AIServiceProvider } from '@prisma/client';

export class CreateSessionDto {
  @ApiProperty({ example: 'Sessão GPT-4', description: 'Nome da sessão' })
  @IsString()
  @IsNotEmpty()
  name!: string;

  @ApiPropertyOptional({
    example: 'Sessão para análise de código',
    description: 'Descrição da sessão',
  })
  @IsString()
  @IsOptional()
  description?: string;

  @ApiProperty({ example: 'gpt-4', description: 'Modelo de IA a ser utilizado' })
  @IsString()
  @IsNotEmpty()
  model!: string;

  @ApiProperty({
    enum: AIServiceProvider,
    example: AIServiceProvider.OPENAI,
    description: 'Provedor do serviço de IA',
  })
  @IsEnum(AIServiceProvider)
  @IsNotEmpty()
  provider!: AIServiceProvider;

  @ApiPropertyOptional({
    example: 0.7,
    description: 'Temperatura do modelo (0-2)',
    minimum: 0,
    maximum: 2,
  })
  @IsNumber()
  @IsOptional()
  @Min(0)
  @Max(2)
  temperature?: number;

  @ApiPropertyOptional({ example: 4096, description: 'Máximo de tokens por resposta', minimum: 1 })
  @IsNumber()
  @IsOptional()
  @Min(1)
  maxTokens?: number;

  @ApiPropertyOptional({ example: 'Você é um assistente útil', description: 'Prompt do sistema' })
  @IsString()
  @IsOptional()
  systemPrompt?: string;

  @ApiPropertyOptional({ example: true, description: 'Se a sessão está ativa', default: true })
  @IsBoolean()
  @IsOptional()
  isActive?: boolean;
}
