import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../../common/prisma/prisma.service';

@Injectable()
export class MetricsService {
  constructor(private readonly prisma: PrismaService) {}

  async getMetrics() {
    const metrics = await this.prisma.metric.findMany({
      take: 10,
      orderBy: { createdAt: 'desc' },
    });

    return { metrics };
  }
}
