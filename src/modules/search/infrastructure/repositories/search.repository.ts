import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../../common/prisma/prisma.service';
import { SearchRepositoryInterface } from '../../application/ports/search-repository.interface';

@Injectable()
export class SearchRepository implements SearchRepositoryInterface {
  constructor(private readonly prisma: PrismaService) {}

  async searchUsers(query: string) {
    return await this.prisma.user.findMany({
      where: {
        OR: [
          { name: { contains: query, mode: 'insensitive' } },
          { email: { contains: query, mode: 'insensitive' } },
        ],
      },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
      },
      take: 10,
    });
  }

  async searchWorkflows(query: string) {
    return await this.prisma.workflow.findMany({
      where: {
        OR: [
          { name: { contains: query, mode: 'insensitive' } },
          { description: { contains: query, mode: 'insensitive' } },
        ],
      },
      take: 10,
    });
  }

  async indexContent(entityType: string, entityId: string, content: string, title: string) {
    return await this.prisma.searchIndex.create({
      data: {
        entityType: entityType as any,
        entityId,
        title,
        content,
        tags: [],
      },
    });
  }

  async getHistory() {
    return await this.prisma.searchHistory.findMany({
      take: 20,
      orderBy: { createdAt: 'desc' },
      include: {
        user: {
          select: {
            name: true,
            email: true,
          },
        },
      },
    });
  }
}
