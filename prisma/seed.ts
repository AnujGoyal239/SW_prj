// Prisma Seed Script - Creates initial data

import { PrismaClient, StaffRole } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting database seed...');

  // Hash password once for all staff
  const passwordHash = await bcrypt.hash('password123', 10);

  // =====================================================
  // DEPARTMENTS
  // =====================================================
  console.log('Creating departments...');
  
  const departments = await Promise.all([
    prisma.department.upsert({
      where: { code: 'OPD' },
      update: {},
      create: {
        name: 'General OPD',
        code: 'OPD',
        description: 'General Outpatient Department',
        avgServiceTimeMinutes: 15,
        isActive: true,
      },
    }),
    prisma.department.upsert({
      where: { code: 'XRAY' },
      update: {},
      create: {
        name: 'X-Ray',
        code: 'XRAY',
        description: 'X-Ray and Radiology Department',
        avgServiceTimeMinutes: 10,
        isActive: true,
      },
    }),
    prisma.department.upsert({
      where: { code: 'LAB' },
      update: {},
      create: {
        name: 'Lab Tests',
        code: 'LAB',
        description: 'Pathology and Laboratory',
        avgServiceTimeMinutes: 8,
        isActive: true,
      },
    }),
    prisma.department.upsert({
      where: { code: 'PHAR' },
      update: {},
      create: {
        name: 'Pharmacy',
        code: 'PHAR',
        description: 'Medicine Dispensary',
        avgServiceTimeMinutes: 5,
        isActive: true,
      },
    }),
    prisma.department.upsert({
      where: { code: 'EMER' },
      update: {},
      create: {
        name: 'Emergency',
        code: 'EMER',
        description: 'Emergency Department',
        avgServiceTimeMinutes: 20,
        isActive: true,
      },
    }),
  ]);

  console.log(`✅ Created ${departments.length} departments`);

  // =====================================================
  // COUNTERS
  // =====================================================
  console.log('Creating counters...');

  const opdDept = departments.find(d => d.code === 'OPD')!;
  const xrayDept = departments.find(d => d.code === 'XRAY')!;
  const labDept = departments.find(d => d.code === 'LAB')!;
  const pharDept = departments.find(d => d.code === 'PHAR')!;
  const emerDept = departments.find(d => d.code === 'EMER')!;

  const counters = await Promise.all([
    // OPD Counters
    prisma.counter.upsert({
      where: { departmentId_counterNumber: { departmentId: opdDept.id, counterNumber: 1 } },
      update: {},
      create: {
        departmentId: opdDept.id,
        counterNumber: 1,
        counterCode: 'A',
        isActive: true,
      },
    }),
    prisma.counter.upsert({
      where: { departmentId_counterNumber: { departmentId: opdDept.id, counterNumber: 2 } },
      update: {},
      create: {
        departmentId: opdDept.id,
        counterNumber: 2,
        counterCode: 'B',
        isActive: true,
      },
    }),
    // X-Ray Counter
    prisma.counter.upsert({
      where: { departmentId_counterNumber: { departmentId: xrayDept.id, counterNumber: 1 } },
      update: {},
      create: {
        departmentId: xrayDept.id,
        counterNumber: 1,
        counterCode: 'A',
        isActive: true,
      },
    }),
    // Lab Counter
    prisma.counter.upsert({
      where: { departmentId_counterNumber: { departmentId: labDept.id, counterNumber: 1 } },
      update: {},
      create: {
        departmentId: labDept.id,
        counterNumber: 1,
        counterCode: 'A',
        isActive: true,
      },
    }),
    // Pharmacy Counter
    prisma.counter.upsert({
      where: { departmentId_counterNumber: { departmentId: pharDept.id, counterNumber: 1 } },
      update: {},
      create: {
        departmentId: pharDept.id,
        counterNumber: 1,
        counterCode: 'A',
        isActive: true,
      },
    }),
    // Emergency Counter
    prisma.counter.upsert({
      where: { departmentId_counterNumber: { departmentId: emerDept.id, counterNumber: 1 } },
      update: {},
      create: {
        departmentId: emerDept.id,
        counterNumber: 1,
        counterCode: 'A',
        isActive: true,
      },
    }),
  ]);

  console.log(`✅ Created ${counters.length} counters`);

  // =====================================================
  // STAFF
  // =====================================================
  console.log('Creating staff accounts...');

  const staff = await Promise.all([
    prisma.staff.upsert({
      where: { email: 'admin@mediqueue.com' },
      update: {},
      create: {
        name: 'Super Admin',
        email: 'admin@mediqueue.com',
        passwordHash,
        role: StaffRole.SUPER_ADMIN,
        isActive: true,
      },
    }),
    prisma.staff.upsert({
      where: { email: 'opd@mediqueue.com' },
      update: {},
      create: {
        name: 'OPD Staff',
        email: 'opd@mediqueue.com',
        passwordHash,
        role: StaffRole.OPERATOR,
        departmentId: opdDept.id,
        isActive: true,
      },
    }),
    prisma.staff.upsert({
      where: { email: 'xray@mediqueue.com' },
      update: {},
      create: {
        name: 'X-Ray Staff',
        email: 'xray@mediqueue.com',
        passwordHash,
        role: StaffRole.OPERATOR,
        departmentId: xrayDept.id,
        isActive: true,
      },
    }),
  ]);

  console.log(`✅ Created ${staff.length} staff accounts`);

  console.log('\n🎉 Seed completed successfully!\n');
  console.log('📝 Default Credentials:');
  console.log('   Super Admin: admin@mediqueue.com / password123');
  console.log('   OPD Staff: opd@mediqueue.com / password123');
  console.log('   X-Ray Staff: xray@mediqueue.com / password123');
  console.log('\n⚠️  IMPORTANT: Change these passwords in production!\n');
}

main()
  .catch((e) => {
    console.error('❌ Error during seed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
