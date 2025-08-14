import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main(){
  console.log('Seeding demo data (no payment gateway)...');

  const school = await prisma.school.upsert({
    where: { id: 'safalta-0001' },
    update: {},
    create: { id: 'safalta-0001', name: 'Safalta Shikshan Samiti', plan: 'pro', stripeCustomerId: null }
  });

  const adminEmail = 'admin@safalta.org';
  const passwordHash = await bcrypt.hash('Safalta@123', 10);

  await prisma.user.upsert({
    where: { email: adminEmail },
    update: {},
    create: { id: 'u-safalta-admin', email: adminEmail, password: passwordHash, name: 'Safalta Admin', role: 'SchoolAdmin', schoolId: school.id }
  });

  const s1 = await prisma.student.create({ data: { name: 'Aman Kumar', admissionNo: 'SFT001', schoolId: school.id }});
  await prisma.student.create({ data: { name: 'Rina Devi', admissionNo: 'SFT002', schoolId: school.id }});
  await prisma.student.create({ data: { name: 'Vikram Singh', admissionNo: 'SFT003', schoolId: school.id }});

  const inv = await prisma.invoice.create({
    data: {
      invoiceNo: 'SFT-2025-0001',
      schoolId: school.id,
      studentId: s1.id,
      totalAmount: 5000,
      status: 'issued',
      items: {
        create: [
          { desc: 'Tuition Fee - June 2025', amount: 4000 },
          { desc: 'Lab Fee', amount: 1000 }
        ]
      }
    }
  });

  await prisma.journalEntry.create({
    data: {
      schoolId: school.id,
      refType: 'INVOICE',
      refId: inv.id,
      lines: JSON.stringify([
        { account: 'Accounts Receivable', debit: 5000, credit: 0 },
        { account: 'Fee Income', debit: 0, credit: 5000 }
      ])
    }
  });

  console.log('Seed done. Admin login -> email: admin@safalta.org | pass: Safalta@123');
}

main().catch(e => { console.error(e); process.exit(1); }).finally(() => prisma.$disconnect());
