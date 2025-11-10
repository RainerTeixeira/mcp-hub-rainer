import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../../common/prisma/prisma.service';
import { AIRepositoryInterface } from '../../application/ports/ai-repository.interface';

@Injectable()
export class AIRepository implements AIRepositoryInterface {
  constructor(private readonly prisma: PrismaService) {}

  async analyzeCode(code: string, language: string) {
    const linesOfCode = code.split('\n').length;
    return await this.prisma.codeAnalysis.create({
      data: {
        content: code,
        language,
        type: 'static',
        suggestions: ['Use TypeScript', 'Add error handling'],
        metrics: {
          create: [
            {
              name: 'lines_of_code',
              value: linesOfCode,
              type: 'count',
              description: 'Total de linhas de código',
            },
          ],
        },
        user: { connect: { id: 'system' } },
      },
    });
  }

  async getMetrics() {
    return await this.prisma.metric.findMany({
      take: 10,
      orderBy: { createdAt: 'desc' },
    });
  }
}
