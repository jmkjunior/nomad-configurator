import { injectable } from 'tsyringe';
import { prisma } from '../prisma/client';
import { IUserRepository } from '../../../domain/repositories/IUserRepository';
import { UserEntity } from '../../../domain/entities/User';

@injectable()
export class PrismaUserRepository implements IUserRepository {
  async findByEmail(email: string): Promise<UserEntity | null> {
    const user = await prisma.user.findUnique({
      where: { email },
    });
    if (!user) return null;
    return {
      id: user.id,
      email: user.email,
      name: user.name,
      passwordHash: user.passwordHash,
      role: user.role,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
    };
  }

  async create(user: Omit<UserEntity, 'id' | 'createdAt' | 'updatedAt' | 'role'> & { role?: string }): Promise<UserEntity> {
    const newUser = await prisma.user.create({
      data: {
        email: user.email,
        name: user.name,
        passwordHash: user.passwordHash,
        role: user.role || 'USER',
      },
    });
    return {
      id: newUser.id,
      email: newUser.email,
      name: newUser.name,
      passwordHash: newUser.passwordHash,
      role: newUser.role,
      createdAt: newUser.createdAt,
      updatedAt: newUser.updatedAt,
    };
  }
}