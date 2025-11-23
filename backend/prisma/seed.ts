import { PrismaClient, UserRole, ProgramStatus } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

/**
 * Seed script to populate the database with initial test data.
 * This includes:
 * - 1 Admin user
 * - 1 Student user
 * - 2 Test programs
 */
async function main() {
  console.log('Starting seed...');

  // Hash password for users (using bcrypt with default salt rounds: 10)
  const defaultPassword = 'password123';
  const hashedPassword = await bcrypt.hash(defaultPassword, 10);

  // Create Admin user
  const admin = await prisma.user.upsert({
    where: { email: 'admin@example.com' },
    update: {},
    create: {
      fullName: 'Admin User',
      email: 'admin@example.com',
      password: hashedPassword,
      role: UserRole.ADMIN,
      programId: null,
    },
  });

  console.log('Created admin user:', admin.email);

  // Create Student user
  const student = await prisma.user.upsert({
    where: { email: 'student@example.com' },
    update: {},
    create: {
      fullName: 'Student User',
      email: 'student@example.com',
      password: hashedPassword,
      role: UserRole.STUDENT,
      programId: null,
    },
  });

  console.log('Created student user:', student.email);

  // Create Program 1: ACTIVE
  const program1 = await prisma.program.upsert({
    where: { id: 1 },
    update: {},
    create: {
      name: 'Full Stack Development Bootcamp',
      description: 'Intensive bootcamp covering frontend and backend technologies',
      startDate: new Date('2024-03-01'),
      status: ProgramStatus.ACTIVE,
    },
  });

  console.log('Created program 1:', program1.name);

  // Create Program 2: INACTIVE
  const program2 = await prisma.program.upsert({
    where: { id: 2 },
    update: {},
    create: {
      name: 'Data Science Fundamentals',
      description: 'Introduction to data analysis and machine learning',
      startDate: new Date('2023-09-15'),
      status: ProgramStatus.INACTIVE,
    },
  });

  console.log('Created program 2:', program2.name);

  console.log('Seed completed successfully!');
  console.log('\nTest credentials:');
  console.log('Admin: admin@example.com / password123');
  console.log('Student: student@example.com / password123');
}

main()
  .catch((e) => {
    console.error('Error during seed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

