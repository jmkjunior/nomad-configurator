import { container } from 'tsyringe';
import { IProductRepository } from '../../domain/repositories/IProductRepository';
import { IUserRepository } from '../../domain/repositories/IUserRepository';
import { PrismaProductRepository } from '../database/repositories/PrismaProductRepository';
import { PrismaUserRepository } from '../database/repositories/PrismaUserRepository';
import { IBcryptService } from '../auth/BcryptService';
import { IJwtService } from '../auth/JwtService';
import { BcryptService } from '../auth/BcryptService';
import { JwtService } from '../auth/JwtService';

console.log('🔧 Enregistrement des dépendances...');

container.register<IProductRepository>('IProductRepository', {
  useClass: PrismaProductRepository,
});

console.log('✅ ProductRepository enregistré');

container.register<IUserRepository>('IUserRepository', {
  useClass: PrismaUserRepository,
});

console.log('✅ UserRepository enregistré');

container.register<IBcryptService>('IBcryptService', {
  useClass: BcryptService,
});

console.log('✅ BcryptService enregistré');

container.register<IJwtService>('IJwtService', {
  useClass: JwtService,
});

console.log('✅ JwtService enregistré');

console.log('✅ Container DI prêt');

export { container };