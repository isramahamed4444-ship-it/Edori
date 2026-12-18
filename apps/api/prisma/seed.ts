import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcryptjs';
import { v4 as uuidv4 } from 'uuid';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding Edori database...');

  // Create admin user
  const adminPasswordHash = await bcrypt.hash('EdoriAdmin2024!', 12);
  const admin = await prisma.user.upsert({
    where: { phone: '+252634000001' },
    update: {},
    create: {
      id: uuidv4(),
      phone: '+252634000001',
      name: 'Edori Admin',
      email: 'admin@edori.so',
      role: 'SUPER_ADMIN',
      status: 'ACTIVE',
      passwordHash: adminPasswordHash,
      preferredLang: 'en',
    },
  });
  console.log(`  ✅ Admin user created: ${admin.email} (phone: ${admin.phone})`);

  // Create demo customer
  const customer = await prisma.user.upsert({
    where: { phone: '+252634100001' },
    update: {},
    create: {
      id: uuidv4(),
      phone: '+252634100001',
      name: 'Demo Customer',
      role: 'CUSTOMER',
      status: 'ACTIVE',
      preferredLang: 'so',
    },
  });
  console.log(`  ✅ Demo customer created: ${customer.phone}`);

  // Create exchange rates (demo)
  // Zaad → eDahab: 1 Zaad dollar = 1.0000 eDahab dollar (parity for demo)
  const zaadToEdahab = await prisma.exchangeRate.upsert({
    where: { id: 'rate-zaad-edahab' },
    update: {},
    create: {
      id: 'rate-zaad-edahab',
      sourceWallet: 'ZAAD',
      destWallet: 'EDAHAB',
      rate: 10000,       // 1.0000 (rate × 10000)
      feePercent: 150,   // 1.50%
      flatFee: 50,       // $0.50 flat fee in minor units (cents)
      minAmount: 100,    // $1.00 minimum
      maxAmount: 50000000, // $500,000.00 maximum (in cents)
      isActive: true,
      updatedBy: admin.id,
    },
  });
  console.log(`  ✅ Rate: ZAAD → EDAHAB = ${zaadToEdahab.rate / 10000} (fee: ${zaadToEdahab.feePercent / 100}% + $${zaadToEdahab.flatFee / 100})`);

  // eDahab → Zaad
  const edahabToZaad = await prisma.exchangeRate.upsert({
    where: { id: 'rate-edahab-zaad' },
    update: {},
    create: {
      id: 'rate-edahab-zaad',
      sourceWallet: 'EDAHAB',
      destWallet: 'ZAAD',
      rate: 10000,       // 1.0000
      feePercent: 150,   // 1.50%
      flatFee: 50,       // $0.50
      minAmount: 100,    // $1.00
      maxAmount: 50000000,
      isActive: true,
      updatedBy: admin.id,
    },
  });
  console.log(`  ✅ Rate: EDAHAB → ZAAD = ${edahabToZaad.rate / 10000} (fee: ${edahabToZaad.feePercent / 100}% + $${edahabToZaad.flatFee / 100})`);

  // Create admin config
  await prisma.adminConfig.upsert({
    where: { key: 'demo_mode' },
    update: {},
    create: {
      id: uuidv4(),
      key: 'demo_mode',
      value: JSON.stringify({ enabled: true, label: '⚠ DEMO MODE — No real money is moved' }),
      updatedBy: admin.id,
      updatedAt: new Date(),
    },
  });

  await prisma.adminConfig.upsert({
    where: { key: 'quote_expiration_seconds' },
    update: {},
    create: {
      id: uuidv4(),
      key: 'quote_expiration_seconds',
      value: JSON.stringify({ value: 300 }),
      updatedBy: admin.id,
      updatedAt: new Date(),
    },
  });

  console.log('  ✅ Admin config seeded');

  // Create initial audit event
  await prisma.auditEvent.create({
    data: {
      id: uuidv4(),
      action: 'SYSTEM_SEED',
      entityType: 'SYSTEM',
      entityId: 'seed',
      userId: admin.id,
      metadata: JSON.stringify({ message: 'Database seeded with demo data' }),
    },
  });

  console.log('\n✨ Seed complete!');
  console.log('\n📋 Demo Credentials:');
  console.log('  Admin:    admin@edori.so / EdoriAdmin2024!');
  console.log('  Customer: +252634100001 (OTP: 123456 in demo mode)');
}

main()
  .catch((e) => {
    console.error('❌ Seed failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
