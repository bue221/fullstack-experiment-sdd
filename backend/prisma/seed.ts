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
 * - 20 Student users
 * - 3 Programs (owned by first admin)
 * - 12 enrollments in first program
 * - 6 enrollments in second program
 * - 2 enrollments in third program
 * 
 * @throws Error if database operation fails
 */
async function main() {
  console.log('🌱 Starting database seed...');

  try {
    const studentPassword = await bcrypt.hash('student123', 10);
    const adminPassword1 = await bcrypt.hash('admin123', 10);
    const adminPassword2 = await bcrypt.hash('admin456', 10);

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

    // Create 20 Student Users
    console.log('🎓 Creating 20 student users...');
    const students: Awaited<ReturnType<typeof prisma.user.create>>[] = [];
    const firstNames = [
      'María', 'Juan', 'Ana', 'Carlos', 'Laura', 'Pedro', 'Sofía', 'Diego',
      'Isabella', 'Andrés', 'Valentina', 'Miguel', 'Camila', 'Daniel', 'Lucía',
      'Fernando', 'Paula', 'Ricardo', 'Gabriela', 'Alejandro'
    ];
    const lastNames = [
      'García', 'Rodríguez', 'Martínez', 'López', 'González', 'Pérez', 'Sánchez',
      'Ramírez', 'Torres', 'Flores', 'Rivera', 'Gómez', 'Díaz', 'Cruz', 'Morales',
      'Ortiz', 'Gutiérrez', 'Chávez', 'Ramos', 'Jiménez'
    ];

    for (let i = 0; i < 20; i++) {
      const student = await prisma.user.create({
        data: {
          email: `student${i + 1}@example.com`,
          fullName: `${firstNames[i]} ${lastNames[i]}`,
          password: studentPassword,
          role: UserRole.STUDENT,
        },
      });
      students.push(student);
      console.log(`✅ Student ${i + 1}/20 created: ${student.email} (ID: ${student.id})`);
    }

    // Create 3 Programs (owned by first admin)
    console.log('\n📚 Creating 3 programs...');

    const program1 = await prisma.program.create({
      data: {
        name: 'Full Stack Development Bootcamp',
        description: 'Intensive bootcamp covering frontend and backend technologies including React, Node.js, and database management',
        startDate: new Date('2024-02-01'),
        status: ProgramStatus.ACTIVE,
        ownerId: admin1.id,
      },
    });
    console.log(`✅ Program 1 created: ${program1.name} (ID: ${program1.id})`);

    const program2 = await prisma.program.create({
      data: {
        name: 'Data Science & Machine Learning',
        description: 'Comprehensive course on data analysis, machine learning algorithms, and artificial intelligence fundamentals',
        startDate: new Date('2024-03-15'),
        status: ProgramStatus.ACTIVE,
        ownerId: admin1.id,
      },
    });
    console.log(`✅ Program 2 created: ${program2.name} (ID: ${program2.id})`);

    const program3 = await prisma.program.create({
      data: {
        name: 'Cybersecurity Fundamentals',
        description: 'Learn about network security, encryption, ethical hacking, and protection strategies',
        startDate: new Date('2024-04-10'),
        status: ProgramStatus.ACTIVE,
        ownerId: admin1.id,
      },
    });
    console.log(`✅ Program 3 created: ${program3.name} (ID: ${program3.id})`);

    // Create enrollments
    console.log('\n📝 Creating enrollments...');

    // 12 enrollments in first program
    console.log(`   Enrolling 12 students in "${program1.name}"...`);
    for (let i = 0; i < 12; i++) {
      await prisma.userProgram.create({
        data: {
          userId: students[i].id,
          programId: program1.id,
        },
      });
      console.log(`   ✅ ${students[i].fullName} enrolled in program 1`);
    }

    // 6 enrollments in second program
    console.log(`   Enrolling 6 students in "${program2.name}"...`);
    for (let i = 12; i < 18; i++) {
      await prisma.userProgram.create({
        data: {
          userId: students[i].id,
          programId: program2.id,
        },
      });
      console.log(`   ✅ ${students[i].fullName} enrolled in program 2`);
    }

    // 2 enrollments in third program
    console.log(`   Enrolling 2 students in "${program3.name}"...`);
    for (let i = 18; i < 20; i++) {
      await prisma.userProgram.create({
        data: {
          userId: students[i].id,
          programId: program3.id,
        },
      });
      console.log(`   ✅ ${students[i].fullName} enrolled in program 3`);
    }

    console.log('\n✨ Seed completed successfully!');
    console.log('\n📋 Summary:');
    console.log(`   - Admin users: 2`);
    console.log(`   - Student users: 20`);
    console.log(`   - Programs: 3`);
    console.log(`   - Enrollments in Program 1: 12`);
    console.log(`   - Enrollments in Program 2: 6`);
    console.log(`   - Enrollments in Program 3: 2`);
    console.log(`   - Total enrollments: 20`);
    console.log('\n🔑 Login credentials:');
    console.log('   Admin 1:');
    console.log('     Email: admin@example.com');
    console.log('     Password: admin123');
    console.log('   Admin 2:');
    console.log('     Email: admin2@example.com');
    console.log('     Password: admin456');
    console.log('   Students:');
    console.log('     Email: student1@example.com to student20@example.com');
    console.log('     Password: student123 (for all students)');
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

