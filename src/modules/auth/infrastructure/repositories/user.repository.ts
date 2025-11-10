import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../../common/prisma/prisma.service';
import { UserRepositoryInterface } from '../../application/ports/user-repository.interface';
import { UserEntity } from '../../domain/entities/user.entity';

@Injectable()
export class UserRepository implements UserRepositoryInterface {
  constructor(private readonly prisma: PrismaService) {}

  async findByEmail(email: string): Promise<(UserEntity & { password?: string }) | null> {
    const user = await this.prisma.user.findUnique({
      where: { email },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        isActive: true,
        createdAt: true,
        updatedAt: true,
        password: true,
      },
    });

    if (!user) return null;

    return UserEntity.fromPrisma(user);
  }

  async findById(id: string): Promise<UserEntity | null> {
    const user = await this.prisma.user.findUnique({
      where: { id },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        isActive: true,
        createdAt: true,
        updatedAt: true,
        password: true,
      },
    });

    return user ? UserEntity.fromPrisma(user) : null;
  }

  async create(data: { email: string; name: string; password: string }): Promise<UserEntity> {
    const user = await this.prisma.user.create({
      data,
    });

    return UserEntity.fromPrisma(user);
  }
}
