import { PrismaPg } from '@prisma/adapter-pg';
import * as bcrypt from 'bcrypt';
import 'dotenv/config';
import { PrismaClient } from '../src/generated/prisma/client';
import { ProgramStatus, UserRole } from '../src/generated/prisma/enums';

const prisma = new PrismaClient({
  adapter: new PrismaPg({
    connectionString: process.env.DATABASE_URL as string,
  }),
});

/**
 * Seed function to populate database with initial data.
 * 
 * Creates:
 * - 2 Admin users
 * - 1 Program (owned by first admin)
 * - 1 Student user (associated with the program)
 * 
 * @throws Error if database operation fails
 */
async function main() {
  console.log('🌱 Starting database seed...');

  try {
    // Hash passwords for all users
    const adminPassword1 = await bcrypt.hash('admin123', 10);
    const adminPassword2 = await bcrypt.hash('admin456', 10);
    const studentPassword = await bcrypt.hash('student123', 10);

    // Create Admin Users first (needed for program ownerId)
    console.log('👤 Creating admin users...');

    const admin1 = await prisma.user.create({
      data: {
        email: 'admin@example.com',
        fullName: 'Administrator',
        password: adminPassword1,
        role: UserRole.ADMIN,
      },
    });
    console.log(`✅ Admin 1 created: ${admin1.email} (ID: ${admin1.id})`);

    const admin2 = await prisma.user.create({
      data: {
        email: 'admin2@example.com',
        fullName: 'Secondary Administrator',
        password: adminPassword2,
        role: UserRole.ADMIN,
      },
    });
    console.log(`✅ Admin 2 created: ${admin2.email} (ID: ${admin2.id})`);

    // Create Program (owned by first admin)
    console.log('📚 Creating program...');
    const program = await prisma.program.create({
      data: {
        name: 'Full Stack Development Bootcamp',
        description: 'Intensive bootcamp covering frontend and backend technologies',
        startDate: new Date('2024-02-01'),
        status: ProgramStatus.ACTIVE,
        ownerId: admin1.id, // Assign first admin as program owner
      },
    });
    console.log(`✅ Program created: ${program.name} (ID: ${program.id}) owned by ${admin1.email}`);

    // Create Student User
    console.log('🎓 Creating student user...');
    const student = await prisma.user.create({
      data: {
        email: 'student@example.com',
        fullName: 'John Student',
        password: studentPassword,
        role: UserRole.STUDENT,
      },
    });
    console.log(`✅ Student created: ${student.email} (ID: ${student.id})`);

    // Create enrollment (associate student with program)
    console.log('📝 Creating enrollment...');
    await prisma.userProgram.create({
      data: {
        userId: student.id,
        programId: program.id,
      },
    });
    console.log(`✅ Enrollment created: ${student.email} enrolled in ${program.name}`);

    console.log('\n✨ Seed completed successfully!');
    console.log('\n📋 Summary:');
    console.log(`   - Programs: 1`);
    console.log(`   - Admin users: 2`);
    console.log(`   - Student users: 1`);
    console.log('\n🔑 Login credentials:');
    console.log('   Admin 1:');
    console.log('     Email: admin@example.com');
    console.log('     Password: admin123');
    console.log('   Admin 2:');
    console.log('     Email: admin2@example.com');
    console.log('     Password: admin456');
    console.log('   Student:');
    console.log('     Email: student@example.com');
    console.log('     Password: student123');
  } catch (error) {
    console.error('❌ Error during seed:', error);
    throw error;
  }
}

main()
  .catch((error) => {
    console.error('❌ Seed failed:', error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

