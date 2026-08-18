import { prisma } from '../src/infrastructure/database/prisma/client';
import bcrypt from 'bcryptjs';

async function main() {
  console.log('🌱 Seed en cours...');

  await prisma.user.deleteMany({ where: { email: 'admin@nomad.com' } });

  const hashedPassword = await bcrypt.hash('admin123', 10);
  const admin = await prisma.user.create({
    data: {
      email: 'admin@nomad.com',
      name: 'Admin',
      passwordHash: hashedPassword,
      role: 'ADMIN',
    },
  });

  console.log('✅ Seed terminé. Admin créé :', admin.email);
}

main()
  .catch((e) => {
    console.error('❌ Erreur seed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });