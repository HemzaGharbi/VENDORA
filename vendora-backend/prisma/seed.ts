import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  const adminEmail = 'superadmin@vendora.com';

  const existingAdmin = await prisma.user.findUnique({
    where: { email: adminEmail },
  });

  if (!existingAdmin) {
    const hashedPassword = await bcrypt.hash('DefaultAdminPassword123', 10);

    await prisma.user.create({
      data: {
        email: adminEmail,
        phone: BigInt(966500000000),
        password: hashedPassword,
        role: 'ADMIN',
      },
    });
    console.log('✅ Admin user created successfully');
  } else {
    console.log('ℹ️ Admin user already exists.');
  }
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
