import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../../common/prisma/prisma.service';
import { WorkflowRepositoryInterface } from '../../application/ports/workflow-repository.interface';

@Injectable()
export class WorkflowRepository implements WorkflowRepositoryInterface {
  constructor(private readonly prisma: PrismaService) {}

  async findMany() {
    return await this.prisma.workflow.findMany({
      include: {
        users: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        steps: true,
        _count: {
          select: {
            steps: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findById(id: string) {
    return await this.prisma.workflow.findUnique({
      where: { id },
      include: {
        users: true,
        steps: {
          orderBy: { order: 'asc' },
        },
      },
    });
  }

  async create(data: any) {
    return await this.prisma.workflow.create({
      data: {
        name: data.name ?? data.title,
        description: data.description,
        type: data.type,
        // Mapear campo do usuário responsável
        userId: data.userId ?? data.createdById,
        status: 'PENDING',
      },
    });
  }

  async update(id: string, data: any) {
    return await this.prisma.workflow.update({
      where: { id },
      data: {
        ...data,
        updatedAt: new Date(),
      },
    });
  }

  async delete(id: string) {
    await this.prisma.workflow.delete({
      where: { id },
    });
  }
}
