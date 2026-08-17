const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  console.log('Start seeding...');
  
  // Create Roles
  const rolesData = ['ADMIN', 'DOSEN', 'MAHASISWA', 'VALIDATOR', 'DEKANAT'];
  
  for (const roleName of rolesData) {
    await prisma.role.upsert({
      where: { name: roleName },
      update: {},
      create: {
        name: roleName,
        description: `Akses untuk ${roleName}`,
      },
    });
  }
  console.log('Roles created.');

  // Create default Admin
  const adminRole = await prisma.role.findUnique({ where: { name: 'ADMIN' } });
  if (adminRole) {
    const hashedPassword = await bcrypt.hash('admin123', 10);
    await prisma.user.upsert({
      where: { username: 'admin' },
      update: {},
      create: {
        username: 'admin',
        password: hashedPassword,
        roleId: adminRole.id,
      },
    });
    console.log('Admin user created.');
  }
  
  console.log('Seeding finished.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
